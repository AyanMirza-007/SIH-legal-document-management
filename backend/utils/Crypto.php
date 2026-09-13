<?php
// backend/utils/Crypto.php

class Crypto {
    private static string $secretKey = 'sdms_legal_vault_secret_key_2026_x89f!';

    public static function generateId(string $prefix = ''): string {
        $bytes = random_bytes(8);
        $hex = bin2hex($bytes);
        return $prefix ? "{$prefix}-{$hex}" : $hex;
    }

    public static function hashFile(string $filePath): string {
        if (!file_exists($filePath)) {
            return '';
        }
        return hash_file('sha256', $filePath);
    }

    public static function hashString(string $data): string {
        return hash('sha256', $data);
    }

    public static function createToken(array $payload): string {
        $header = base64_encode(json_encode(['typ' => 'JWT', 'alg' => 'HS256']));
        $payload['exp'] = time() + (86400 * 7); // 7 days expiration
        $payload['iat'] = time();
        $payloadEncoded = base64_encode(json_encode($payload));
        $signature = hash_hmac('sha256', "{$header}.{$payloadEncoded}", self::$secretKey);
        
        return "{$header}.{$payloadEncoded}.{$signature}";
    }

    public static function verifyToken(string $token): ?array {
        $parts = explode('.', $token);
        if (count($parts) !== 3) {
            return null;
        }

        [$header, $payloadEncoded, $signature] = $parts;
        $expectedSignature = hash_hmac('sha256', "{$header}.{$payloadEncoded}", self::$secretKey);

        if (!hash_equals($expectedSignature, $signature)) {
            return null;
        }

        $payload = json_decode(base64_decode($payloadEncoded), true);
        if (!$payload || !isset($payload['exp']) || $payload['exp'] < time()) {
            return null;
        }

        return $payload;
    }
}
