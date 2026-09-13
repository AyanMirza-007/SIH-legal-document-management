<?php
// backend/middleware/AuthMiddleware.php
// Bearer Token Extraction, JWT Cryptographic Verification, and Active Account Enforcement

require_once __DIR__ . '/../services/JwtService.php';
require_once __DIR__ . '/../models/User.php';
require_once __DIR__ . '/../utils/Response.php';
require_once __DIR__ . '/../utils/Logger.php';

class AuthMiddleware {
    private static ?array $currentUser = null;

    /**
     * Extract Bearer token from request headers
     */
    public static function getToken(): ?string {
        $headers = '';
        if (isset($_SERVER['HTTP_AUTHORIZATION'])) {
            $headers = trim($_SERVER['HTTP_AUTHORIZATION']);
        } elseif (isset($_SERVER['Authorization'])) {
            $headers = trim($_SERVER['Authorization']);
        } elseif (function_exists('apache_request_headers')) {
            $reqHeaders = apache_request_headers();
            if (isset($reqHeaders['Authorization'])) {
                $headers = trim($reqHeaders['Authorization']);
            } elseif (isset($reqHeaders['authorization'])) {
                $headers = trim($reqHeaders['authorization']);
            }
        }

        if (!empty($headers) && preg_match('/Bearer\s(\S+)/', $headers, $matches)) {
            return $matches[1];
        }

        return null;
    }

    /**
     * Enforce authentication and return authenticated active user
     */
    public static function handle(): array {
        if (self::$currentUser !== null) {
            return self::$currentUser;
        }

        $token = self::getToken();
        if (!$token) {
            Logger::warning('Unauthorized access attempt - missing Bearer token');
            Response::error(401, 'Authentication required. Valid Bearer token must be provided.');
        }

        $payload = JwtService::validateToken($token);
        if (!$payload) {
            Logger::warning('Unauthorized access attempt - invalid or expired token');
            Response::error(401, 'Session invalid or expired. Please re-authenticate.');
        }

        $userId = $payload['user_id'] ?? $payload['sub'] ?? '';
        $user = User::findById($userId);

        if (!$user) {
            Logger::warning("Unauthorized access attempt - user '{$userId}' no longer exists");
            Response::error(401, 'Official personnel account not found in system.');
        }

        // Verify account active status
        if (isset($user['status']) && $user['status'] !== 'active') {
            Logger::warning("Access denied to inactive/locked account: {$user['email']}");
            Response::error(403, "Account is currently {$user['status']}. Please contact System Administrator.");
        }

        self::$currentUser = $user;
        return $user;
    }

    public static function user(): ?array {
        if (self::$currentUser !== null) {
            return self::$currentUser;
        }

        $token = self::getToken();
        if (!$token) {
            return null;
        }

        $payload = JwtService::validateToken($token);
        if (!$payload) {
            return null;
        }

        $userId = $payload['user_id'] ?? $payload['sub'] ?? '';
        $user = User::findById($userId);
        if ($user && (!isset($user['status']) || $user['status'] === 'active')) {
            self::$currentUser = $user;
            return $user;
        }

        return null;
    }
}
