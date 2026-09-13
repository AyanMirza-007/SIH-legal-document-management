<?php
// backend/services/EncryptionService.php
// Enterprise AES-256-GCM Cryptographic Storage Vault Service

require_once __DIR__ . '/../config/Environment.php';
require_once __DIR__ . '/../config/Security.php';

class EncryptionService {
    private const CIPHER = 'aes-256-gcm';
    private const IV_LENGTH = 12; // 96-bit recommended for GCM
    private const TAG_LENGTH = 16; // 128-bit authentication tag

    /**
     * Retrieve 32-byte cryptographic master key
     */
    private static function getKey(): string {
        $rawKey = Environment::get('ENCRYPTION_KEY');
        if (empty($rawKey)) {
            $rawKey = Environment::get('JWT_SECRET', 'sdms_default_secure_vault_key_2026');
        }

        // If provided as 64 hex characters, hex2bin it
        if (strlen($rawKey) === 64 && ctype_xdigit($rawKey)) {
            return hex2bin($rawKey);
        }

        // Derive deterministic 32-byte key via SHA-256
        return hash('sha256', $rawKey, true);
    }

    /**
     * Encrypt string payload using AES-256-GCM
     */
    public static function encrypt(string $plaintext, string $aad = ''): array {
        $key = self::getKey();
        $iv = random_bytes(self::IV_LENGTH);
        $tag = '';

        $ciphertext = openssl_encrypt(
            $plaintext,
            self::CIPHER,
            $key,
            OPENSSL_RAW_DATA,
            $iv,
            $tag,
            $aad,
            self::TAG_LENGTH
        );

        if ($ciphertext === false) {
            throw new RuntimeException('AES-256-GCM encryption operation failed.');
        }

        return [
            'ciphertext' => base64_encode($ciphertext),
            'iv'         => bin2hex($iv),
            'tag'        => bin2hex($tag)
        ];
    }

    /**
     * Decrypt string payload using AES-256-GCM
     */
    public static function decrypt(string $ciphertextBase64, string $ivHex, string $tagHex, string $aad = ''): ?string {
        $key = self::getKey();
        $ciphertext = base64_decode($ciphertextBase64);
        $iv = hex2bin($ivHex);
        $tag = hex2bin($tagHex);

        $plaintext = openssl_decrypt(
            $ciphertext,
            self::CIPHER,
            $key,
            OPENSSL_RAW_DATA,
            $iv,
            $tag,
            $aad
        );

        return $plaintext !== false ? $plaintext : null;
    }

    /**
     * Encrypt a physical file on disk and save encrypted binary to destination
     */
    public static function encryptFile(string $sourcePath, string $destPath): array {
        if (!file_exists($sourcePath) || !is_readable($sourcePath)) {
            throw new InvalidArgumentException("Source file not found: {$sourcePath}");
        }

        $plainContent = file_get_contents($sourcePath);
        if ($plainContent === false) {
            throw new RuntimeException("Could not read source file: {$sourcePath}");
        }

        $key = self::getKey();
        $iv = random_bytes(self::IV_LENGTH);
        $tag = '';

        $ciphertext = openssl_encrypt(
            $plainContent,
            self::CIPHER,
            $key,
            OPENSSL_RAW_DATA,
            $iv,
            $tag,
            basename($destPath),
            self::TAG_LENGTH
        );

        if ($ciphertext === false) {
            throw new RuntimeException("AES-256-GCM file encryption failed.");
        }

        $dir = dirname($destPath);
        if (!is_dir($dir)) {
            mkdir($dir, 0777, true);
        }

        if (file_put_contents($destPath, $ciphertext, LOCK_EX) === false) {
            throw new RuntimeException("Failed to write encrypted file to {$destPath}");
        }

        return [
            'iv'        => bin2hex($iv),
            'tag'       => bin2hex($tag),
            'file_size' => strlen($ciphertext)
        ];
    }

    /**
     * Decrypt an encrypted file directly into a memory string for streaming
     * Zero residual plaintext stored on disk!
     */
    public static function decryptFileToMemory(string $encryptedPath, string $ivHex, string $tagHex): ?string {
        if (!file_exists($encryptedPath) || !is_readable($encryptedPath)) {
            return null;
        }

        $ciphertext = file_get_contents($encryptedPath);
        if ($ciphertext === false) {
            return null;
        }

        $key = self::getKey();
        $iv = hex2bin($ivHex);
        $tag = hex2bin($tagHex);

        $plaintext = openssl_decrypt(
            $ciphertext,
            self::CIPHER,
            $key,
            OPENSSL_RAW_DATA,
            $iv,
            $tag,
            basename($encryptedPath)
        );

        return $plaintext !== false ? $plaintext : null;
    }
}
