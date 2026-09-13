<?php
// backend/services/HashService.php
// SHA-256 Cryptographic Integrity, File Hashing, and Tamper Verification Service

class HashService {
    /**
     * Compute SHA-256 checksum for physical file
     */
    public static function hashFile(string $filePath): string {
        if (!file_exists($filePath) || !is_readable($filePath)) {
            return '';
        }
        return hash_file('sha256', $filePath) ?: '';
    }

    /**
     * Compute SHA-256 hash for arbitrary string data
     */
    public static function hashString(string $data): string {
        return hash('sha256', $data);
    }

    /**
     * Constant-time verification of physical file hash against expected hash
     */
    public static function verifyFileHash(string $filePath, string $expectedHash): bool {
        if (empty($expectedHash) || !file_exists($filePath)) {
            return false;
        }
        $actual = self::hashFile($filePath);
        return hash_equals(strtolower($expectedHash), strtolower($actual));
    }

    /**
     * Constant-time verification of string hash
     */
    public static function verifyStringHash(string $data, string $expectedHash): bool {
        $actual = self::hashString($data);
        return hash_equals(strtolower($expectedHash), strtolower($actual));
    }

    /**
     * Computes the deterministic SHA-256 block hash for the tamper-evident audit ledger chain
     */
    public static function computeAuditHash(string $previousHash, array $log): string {
        $id = $log['id'] ?? '';
        $userId = !empty($log['user_id']) ? $log['user_id'] : ($log['user_name'] ?? 'system');
        $action = strtoupper($log['action'] ?? '');
        $module = !empty($log['module']) ? $log['module'] : ($log['entity_type'] ?? 'General');
        $resourceId = !empty($log['resource_id']) ? $log['resource_id'] : ($log['entity_name'] ?? 'System');
        $timestamp = $log['created_at'] ?? $log['timestamp'] ?? '';
        $status = $log['status'] ?? 'Success';

        $payload = implode('|', [
            $previousHash,
            $id,
            $userId,
            $action,
            $module,
            $resourceId,
            $timestamp,
            $status
        ]);

        return hash('sha256', $payload);
    }
}
