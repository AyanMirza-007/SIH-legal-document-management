<?php
// backend/services/TokenService.php
// Refresh Token Life Cycle, Session Blacklisting, and Invalidation Service

require_once __DIR__ . '/../config/Database.php';
require_once __DIR__ . '/../config/Security.php';
require_once __DIR__ . '/HashService.php';

class TokenService {
    /**
     * Generate an opaque cryptographically secure refresh token and persist in DB
     */
    public static function createRefreshToken(string $userId): string {
        $pdo = Database::getConnection();
        $rawToken = bin2hex(random_bytes(32));
        $tokenHash = HashService::hashString($rawToken);

        $id = 'rft-' . bin2hex(random_bytes(8));
        $expiresAt = date('Y-m-d H:i:s', time() + SecurityConfig::REFRESH_TOKEN_EXPIRY_SECONDS);
        $now = date('Y-m-d H:i:s');

        $stmt = $pdo->prepare("INSERT INTO refresh_tokens (id, user_id, token_hash, expires_at, revoked, created_at)
            VALUES (:id, :user_id, :token_hash, :expires_at, 0, :created_at)");

        $stmt->execute([
            'id'         => $id,
            'user_id'    => $userId,
            'token_hash' => $tokenHash,
            'expires_at' => $expiresAt,
            'created_at' => $now
        ]);

        return $rawToken;
    }

    /**
     * Verify a raw refresh token and return the associated user
     */
    public static function verifyRefreshToken(string $rawToken): ?array {
        $pdo = Database::getConnection();
        $tokenHash = HashService::hashString($rawToken);
        $now = date('Y-m-d H:i:s');

        $stmt = $pdo->prepare("SELECT rt.*, u.id as user_id, u.email, u.role, u.name, u.status 
            FROM refresh_tokens rt
            JOIN users u ON rt.user_id = u.id
            WHERE rt.token_hash = :hash AND rt.revoked = 0 AND rt.expires_at > :now
            LIMIT 1");

        $stmt->execute(['hash' => $tokenHash, 'now' => $now]);
        $row = $stmt->fetch();

        if (!$row) {
            return null;
        }

        if (($row['status'] ?? 'active') !== 'active') {
            return null;
        }

        return $row;
    }

    /**
     * Revoke a specific refresh token (used on logout or token rotation)
     */
    public static function revokeRefreshToken(string $rawToken): bool {
        $pdo = Database::getConnection();
        $tokenHash = HashService::hashString($rawToken);

        $stmt = $pdo->prepare("UPDATE refresh_tokens SET revoked = 1, updated_at = :now WHERE token_hash = :hash");
        return $stmt->execute([
            'now'  => date('Y-m-d H:i:s'),
            'hash' => $tokenHash
        ]);
    }

    /**
     * Invalidate all active sessions for a user (e.g. on password change / compromise)
     */
    public static function revokeAllUserTokens(string $userId): bool {
        $pdo = Database::getConnection();
        $stmt = $pdo->prepare("UPDATE refresh_tokens SET revoked = 1, updated_at = :now WHERE user_id = :userId");
        return $stmt->execute([
            'now'    => date('Y-m-d H:i:s'),
            'userId' => $userId
        ]);
    }

    /**
     * Purge expired refresh tokens
     */
    public static function cleanupExpired(): void {
        $pdo = Database::getConnection();
        $now = date('Y-m-d H:i:s');
        $stmt = $pdo->prepare("DELETE FROM refresh_tokens WHERE expires_at < :now OR revoked = 1");
        $stmt->execute(['now' => $now]);
    }
}
