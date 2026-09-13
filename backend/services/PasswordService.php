<?php
// backend/services/PasswordService.php
// Enterprise Password Hashing, Verification, Strength Policy, and Reset Service

require_once __DIR__ . '/../config/Database.php';
require_once __DIR__ . '/HashService.php';

class PasswordService {
    private const BCRYPT_COST = 12;

    /**
     * Hash password using strong BCRYPT algorithm with cost factor 12
     */
    public static function hash(string $password): string {
        return password_hash($password, PASSWORD_BCRYPT, ['cost' => self::BCRYPT_COST]);
    }

    /**
     * Constant-time verification of raw password against stored hash
     */
    public static function verify(string $password, string $hash): bool {
        return password_verify($password, $hash);
    }

    /**
     * Validate password complexity against enterprise security requirements
     */
    public static function validateStrength(string $password): array {
        $errors = [];

        if (strlen($password) < 8) {
            $errors[] = 'Password must be at least 8 characters long.';
        }
        if (!preg_match('/[a-zA-Z]/', $password)) {
            $errors[] = 'Password must contain at least one alphabetic letter.';
        }
        if (!preg_match('/[0-9]/', $password)) {
            $errors[] = 'Password must contain at least one numeric digit.';
        }

        return $errors;
    }

    /**
     * Create a secure password reset token in password_resets table
     */
    public static function createResetToken(string $email): string {
        $pdo = Database::getConnection();
        $token = bin2hex(random_bytes(32));
        $tokenHash = HashService::hashString($token);
        $expiresAt = date('Y-m-d H:i:s', time() + 3600); // 1 hour expiration
        $now = date('Y-m-d H:i:s');

        // Invalidate older tokens for this email
        $stmt = $pdo->prepare("DELETE FROM password_resets WHERE email = :email");
        $stmt->execute(['email' => $email]);

        $stmt = $pdo->prepare("INSERT INTO password_resets (email, token_hash, expires_at, created_at)
            VALUES (:email, :token_hash, :expires_at, :created_at)");

        $stmt->execute([
            'email'      => $email,
            'token_hash' => $tokenHash,
            'expires_at' => $expiresAt,
            'created_at' => $now
        ]);

        return $token;
    }

    /**
     * Verify a password reset token and return email if valid
     */
    public static function verifyResetToken(string $token): ?string {
        $pdo = Database::getConnection();
        $tokenHash = HashService::hashString($token);
        $now = date('Y-m-d H:i:s');

        $stmt = $pdo->prepare("SELECT email FROM password_resets WHERE token_hash = :hash AND expires_at > :now LIMIT 1");
        $stmt->execute(['hash' => $tokenHash, 'now' => $now]);
        $row = $stmt->fetch();

        return $row ? $row['email'] : null;
    }
}
