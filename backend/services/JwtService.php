<?php
// backend/services/JwtService.php
// Cryptographically Verified JSON Web Token (HS256) Service

require_once __DIR__ . '/../config/Environment.php';
require_once __DIR__ . '/../config/Security.php';

class JwtService {
    private static function getSecret(): string {
        $secret = Environment::get('JWT_SECRET');
        if (empty($secret)) {
            $secret = 'sdms_emergency_fallback_secret_key_2026';
        }
        return $secret;
    }

    private static function base64UrlEncode(string $data): string {
        return rtrim(strtr(base64_encode($data), '+/', '-_'), '=');
    }

    private static function base64UrlDecode(string $data): string {
        return base64_decode(str_pad(strtr($data, '-_', '+/'), strlen($data) % 4 ? strlen($data) + (4 - strlen($data) % 4) : strlen($data), '=', STR_PAD_RIGHT));
    }

    /**
     * Generate secure JWT with minimal, non-sensitive claims
     */
    public static function generateToken(array $user, int $lifetime = SecurityConfig::JWT_EXPIRY_SECONDS): string {
        $now = time();
        $header = self::base64UrlEncode(json_encode(['typ' => 'JWT', 'alg' => 'HS256']));

        $role = $user['role'] ?? SecurityConfig::ROLE_VIEWER;
        if (isset(SecurityConfig::ROLE_ALIASES[$role])) {
            $role = SecurityConfig::ROLE_ALIASES[$role];
        }

        $payloadData = [
            'sub'     => (string)($user['id'] ?? ''),
            'user_id' => (string)($user['id'] ?? ''),
            'email'   => (string)($user['email'] ?? ''),
            'name'    => (string)($user['name'] ?? ''),
            'role'    => $role,
            'iat'     => $now,
            'exp'     => $now + $lifetime,
            'jti'     => bin2hex(random_bytes(16))
        ];

        $payload = self::base64UrlEncode(json_encode($payloadData));
        $signature = self::base64UrlEncode(hash_hmac('sha256', "{$header}.{$payload}", self::getSecret(), true));

        return "{$header}.{$payload}.{$signature}";
    }

    /**
     * Validate JWT structure, expiration, and cryptographic HMAC signature
     */
    public static function validateToken(string $token): ?array {
        $parts = explode('.', $token);
        if (count($parts) !== 3) {
            return null;
        }

        [$headerB64, $payloadB64, $sigB64] = $parts;

        // Verify HMAC-SHA256 signature
        $expectedSig = self::base64UrlEncode(hash_hmac('sha256', "{$headerB64}.{$payloadB64}", self::getSecret(), true));
        if (!hash_equals($expectedSig, $sigB64)) {
            return null;
        }

        $payload = json_decode(self::base64UrlDecode($payloadB64), true);
        if (!is_array($payload)) {
            return null;
        }

        // Check expiration
        if (!isset($payload['exp']) || $payload['exp'] < time()) {
            return null;
        }

        // Check required fields
        if (empty($payload['user_id']) || empty($payload['role'])) {
            return null;
        }

        return $payload;
    }

    /**
     * Decode payload without verifying signature (for inspection)
     */
    public static function decode(string $token): ?array {
        $parts = explode('.', $token);
        if (count($parts) !== 3) {
            return null;
        }
        $payload = json_decode(self::base64UrlDecode($parts[1]), true);
        return is_array($payload) ? $payload : null;
    }

    /**
     * Check if a decoded payload is expired
     */
    public static function isExpired(array $payload): bool {
        return !isset($payload['exp']) || $payload['exp'] < time();
    }
}
