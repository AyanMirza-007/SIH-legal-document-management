<?php
// backend/middleware/RateLimitMiddleware.php
// Enterprise Rate Limiting, Failed Login Tracking, and Brute Force Defense Middleware

require_once __DIR__ . '/../config/Database.php';
require_once __DIR__ . '/../config/Security.php';
require_once __DIR__ . '/../utils/Response.php';
require_once __DIR__ . '/../utils/Logger.php';

class RateLimitMiddleware {
    /**
     * General API rate limiting per IP address (120 requests/minute default)
     */
    public static function handle(): void {
        $ip = $_SERVER['REMOTE_ADDR'] ?? '127.0.0.1';
        $limit = SecurityConfig::getRateLimitPerMinute();
        $now = time();
        $windowStart = $now - 60;

        try {
            $pdo = Database::getConnection();

            // Clean up old window records
            $pdo->prepare("DELETE FROM login_attempts WHERE attempt_type = 'api_request' AND attempt_time < :expire")
                ->execute(['expire' => date('Y-m-d H:i:s', $windowStart)]);

            // Count requests in last minute
            $stmt = $pdo->prepare("SELECT COUNT(*) FROM login_attempts 
                WHERE ip_address = :ip AND attempt_type = 'api_request' AND attempt_time >= :start");
            $stmt->execute(['ip' => $ip, 'start' => date('Y-m-d H:i:s', $windowStart)]);
            $requestCount = (int)$stmt->fetchColumn();

            if ($requestCount >= $limit) {
                Logger::rateLimit("API Rate Limit Exceeded for IP: {$ip} ({$requestCount} requests/min)");
                header("Retry-After: 60");
                header("X-RateLimit-Limit: {$limit}");
                header("X-RateLimit-Remaining: 0");
                Response::error(429, "Too Many Requests: Rate limit exceeded ({$limit} requests/min). Please wait 60 seconds before retrying.");
            }

            // Record this request
            $ins = $pdo->prepare("INSERT INTO login_attempts (id, ip_address, identifier, attempt_type, success, attempt_time) 
                VALUES (:id, :ip, :ident, 'api_request', 1, :now)");
            $ins->execute([
                'id'    => 'req-' . bin2hex(random_bytes(6)),
                'ip'    => $ip,
                'ident' => $_SERVER['REQUEST_URI'] ?? 'api',
                'now'   => date('Y-m-d H:i:s')
            ]);

            header("X-RateLimit-Limit: {$limit}");
            header("X-RateLimit-Remaining: " . max(0, $limit - $requestCount - 1));
        } catch (Throwable) {
            // continue
        }
    }

    /**
     * Determine if account or IP is locked without exiting (for testing and query logic)
     */
    public static function isLocked(string $email, string $ip): bool {
        $limit = SecurityConfig::getFailedLoginLimit();
        $lockoutMinutes = SecurityConfig::getLockoutDurationMinutes();
        $windowStart = date('Y-m-d H:i:s', time() - ($lockoutMinutes * 60));

        try {
            $pdo = Database::getConnection();

            // Check if user account is locked in users table
            $usrStmt = $pdo->prepare("SELECT locked_until FROM users WHERE LOWER(email) = LOWER(:email) LIMIT 1");
            $usrStmt->execute(['email' => $email]);
            $user = $usrStmt->fetch();

            if ($user && !empty($user['locked_until']) && strtotime($user['locked_until']) > time()) {
                return true;
            }

            // Check IP/email failed attempts in login_attempts table
            $stmt = $pdo->prepare("SELECT COUNT(*) FROM login_attempts 
                WHERE (LOWER(identifier) = LOWER(:email) OR ip_address = :ip)
                  AND attempt_type = 'login' 
                  AND success = 0 
                  AND attempt_time >= :start");
            $stmt->execute([
                'email' => $email,
                'ip'    => $ip,
                'start' => $windowStart
            ]);

            $failedCount = (int)$stmt->fetchColumn();
            return $failedCount >= $limit;
        } catch (Throwable) {
            return false;
        }
    }

    /**
     * Check if email or IP is locked due to 5 failed login attempts and halt if locked
     */
    public static function checkLoginLockout(string $email, string $ip): void {
        if (self::isLocked($email, $ip)) {
            $lockoutMinutes = SecurityConfig::getLockoutDurationMinutes();
            Logger::warning("Brute force lockout triggered for {$email} / {$ip}");
            Response::error(429, "Too Many Failed Attempts: Account temporarily locked for {$lockoutMinutes} minutes to protect security.");
        }
    }

    /**
     * Record a failed login attempt and lock account if limit reached
     */
    public static function recordFailedLogin(string $email, string $ip): void {
        $now = date('Y-m-d H:i:s');
        $lockoutMinutes = SecurityConfig::getLockoutDurationMinutes();
        $limit = SecurityConfig::getFailedLoginLimit();

        try {
            $pdo = Database::getConnection();

            // 1. Insert into login_attempts table
            $stmt = $pdo->prepare("INSERT INTO login_attempts (id, ip_address, identifier, attempt_type, success, attempt_time) 
                VALUES (:id, :ip, :ident, 'login', 0, :now)");
            $stmt->execute([
                'id'    => 'att-' . bin2hex(random_bytes(6)),
                'ip'    => $ip,
                'ident' => strtolower($email),
                'now'   => $now
            ]);

            // 2. Increment user failed_logins count and lock if threshold met
            $userStmt = $pdo->prepare("SELECT id, failed_logins FROM users WHERE LOWER(email) = LOWER(:email) LIMIT 1");
            $userStmt->execute(['email' => $email]);
            $user = $userStmt->fetch();

            if ($user) {
                $newFails = (int)($user['failed_logins'] ?? 0) + 1;
                $lockedUntil = null;
                if ($newFails >= $limit) {
                    $lockedUntil = date('Y-m-d H:i:s', time() + ($lockoutMinutes * 60));
                }

                $upd = $pdo->prepare("UPDATE users SET failed_logins = :fails, locked_until = :locked, updated_at = :now WHERE id = :id");
                $upd->execute([
                    'fails'  => $newFails,
                    'locked' => $lockedUntil,
                    'now'    => $now,
                    'id'     => $user['id']
                ]);
            }
        } catch (Throwable) {
            // continue
        }
    }

    /**
     * Reset failed attempts after successful authentication
     */
    public static function resetLoginAttempts(string $email, string $ip): void {
        try {
            $pdo = Database::getConnection();

            // Clear user lock and failed logins
            $upd = $pdo->prepare("UPDATE users SET failed_logins = 0, locked_until = NULL, last_login_at = :now WHERE LOWER(email) = LOWER(:email)");
            $upd->execute([
                'now'   => date('Y-m-d H:i:s'),
                'email' => $email
            ]);

            // Clear login_attempts for this email/IP
            $del = $pdo->prepare("DELETE FROM login_attempts WHERE (LOWER(identifier) = LOWER(:email) OR ip_address = :ip) AND attempt_type = 'login'");
            $del->execute([
                'email' => $email,
                'ip'    => $ip
            ]);
        } catch (Throwable) {
            // continue
        }
    }
}
