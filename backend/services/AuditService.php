<?php
// backend/services/AuditService.php
// Tamper-Evident Cryptographic Hash Chain Audit Ledger Service

require_once __DIR__ . '/../config/Database.php';
require_once __DIR__ . '/HashService.php';

class AuditService {
    public const GENESIS_HASH = '0000000000000000000000000000000000000000000000000000000000000000';

    /**
     * Get the latest block's current_hash to link the next record
     */
    public static function getLatestHash(): string {
        $pdo = Database::getConnection();
        try {
            $stmt = $pdo->query("SELECT current_hash, sha256_seal FROM audit_logs ORDER BY created_at DESC, id DESC LIMIT 1");
            $latest = $stmt->fetch();
            if ($latest) {
                return !empty($latest['current_hash']) ? $latest['current_hash'] : (!empty($latest['sha256_seal']) ? $latest['sha256_seal'] : self::GENESIS_HASH);
            }
        } catch (Throwable) {
            // fallback if columns are still in migration
        }

        return self::GENESIS_HASH;
    }

    /**
     * Record a new tamper-evident audit event linking to previous hash block
     */
    public static function log(array $data): array {
        $pdo = Database::getConnection();
        $id = $data['id'] ?? ('log-' . bin2hex(random_bytes(8)));
        $now = date('Y-m-d H:i:s');

        $userId      = !empty($data['user_id']) ? $data['user_id'] : ($data['user']['id'] ?? 'system');
        $userName    = !empty($data['user_name']) ? $data['user_name'] : ($data['user']['name'] ?? 'System User');
        $action      = strtoupper($data['action'] ?? 'ACTION');
        $module      = !empty($data['module']) ? $data['module'] : ($data['entity_type'] ?? 'General');
        $resourceId  = !empty($data['resource_id']) ? $data['resource_id'] : ($data['entity_name'] ?? 'System');
        $ipAddress   = $data['ip_address'] ?? ($_SERVER['REMOTE_ADDR'] ?? '127.0.0.1');
        $userAgent   = $data['user_agent'] ?? ($_SERVER['HTTP_USER_AGENT'] ?? 'DocSecure SDMS Client');
        $status      = $data['status'] ?? 'Success';
        $description = $data['description'] ?? ($data['details'] ?? 'Cryptographically sealed audit transaction.');

        $previousHash = self::getLatestHash();

        // Calculate deterministic block hash
        $currentHash = HashService::computeAuditHash($previousHash, [
            'id'          => $id,
            'user_id'     => $userId,
            'action'      => $action,
            'module'      => $module,
            'resource_id' => $resourceId,
            'created_at'  => $now,
            'status'      => $status
        ]);

        $stmt = $pdo->prepare("INSERT INTO audit_logs (
            id, user_id, user_name, action, module, entity_type, resource_id, entity_name, 
            ip_address, user_agent, details, previous_hash, current_hash, sha256_seal, status, created_at
        ) VALUES (
            :id, :user_id, :user_name, :action, :module, :entity_type, :resource_id, :entity_name, 
            :ip_address, :user_agent, :details, :previous_hash, :current_hash, :sha256_seal, :status, :created_at
        )");

        $stmt->execute([
            'id'            => $id,
            'user_id'       => $userId,
            'user_name'     => $userName,
            'action'        => $action,
            'module'        => $module,
            'entity_type'   => $module,
            'resource_id'   => $resourceId,
            'entity_name'   => $resourceId,
            'ip_address'    => $ipAddress,
            'user_agent'    => $userAgent,
            'details'       => $description,
            'previous_hash' => $previousHash,
            'current_hash'  => $currentHash,
            'sha256_seal'   => $currentHash,
            'status'        => $status,
            'created_at'    => $now
        ]);

        return [
            'id'           => $id,
            'user_name'    => $userName,
            'action'       => $action,
            'module'       => $module,
            'resource_id'  => $resourceId,
            'status'       => $status,
            'previousHash' => $previousHash,
            'currentHash'  => $currentHash,
            'timestamp'    => $now
        ];
    }

    /**
     * Verify the entire cryptographic hash chain across all audit logs
     * Identifies any dropped, edited, or tampered records
     */
    public static function verifyAuditChain(): array {
        $pdo = Database::getConnection();
        $stmt = $pdo->query("SELECT * FROM audit_logs ORDER BY created_at ASC, id ASC");
        $logs = $stmt->fetchAll();

        if (empty($logs)) {
            return [
                'verified'     => true,
                'totalRecords' => 0,
                'message'      => 'Audit ledger is empty. Genesis state intact.'
            ];
        }

        $expectedPrevious = self::GENESIS_HASH;
        $verifiedCount = 0;

        foreach ($logs as $index => $log) {
            $recordPrevHash = $log['previous_hash'] ?? '';
            $recordCurrHash = $log['current_hash'] ?? $log['sha256_seal'] ?? '';

            // If genesis block
            if ($index === 0 && empty($recordPrevHash)) {
                $recordPrevHash = self::GENESIS_HASH;
            }

            if (!empty($recordPrevHash) && !hash_equals($expectedPrevious, $recordPrevHash)) {
                return [
                    'verified'           => false,
                    'totalRecords'       => count($logs),
                    'compromisedAtBlock' => $log['id'],
                    'blockIndex'         => $index + 1,
                    'action'             => $log['action'],
                    'recordedPrev'       => $recordPrevHash,
                    'expectedPrev'       => $expectedPrevious,
                    'error'              => "Broken Hash Link detected at Block #{$log['id']}. Chain integrity compromised!"
                ];
            }

            // Recompute current hash
            $recomputed = HashService::computeAuditHash($recordPrevHash, [
                'id'          => $log['id'],
                'user_id'     => !empty($log['user_id']) ? $log['user_id'] : ($log['user_name'] ?? 'system'),
                'action'      => strtoupper($log['action'] ?? ''),
                'module'      => !empty($log['module']) ? $log['module'] : ($log['entity_type'] ?? 'General'),
                'resource_id' => !empty($log['resource_id']) ? $log['resource_id'] : ($log['entity_name'] ?? 'System'),
                'created_at'  => $log['created_at'],
                'status'      => $log['status'] ?? 'Success'
            ]);

            // If current_hash was populated, verify its cryptographic validity
            if (!empty($log['current_hash']) && !hash_equals($recomputed, $recordCurrHash)) {
                return [
                    'verified'           => false,
                    'totalRecords'       => count($logs),
                    'compromisedAtBlock' => $log['id'],
                    'blockIndex'         => $index + 1,
                    'action'             => $log['action'],
                    'recomputed'         => $recomputed,
                    'stored'             => $recordCurrHash,
                    'error'              => "Block Content Tampered at #{$log['id']}. Recomputed hash does not match stored block seal!"
                ];
            }

            $expectedPrevious = $recordCurrHash;
            $verifiedCount++;
        }

        return [
            'verified'       => true,
            'totalRecords'   => count($logs),
            'verifiedBlocks' => $verifiedCount,
            'latestHash'     => $expectedPrevious,
            'message'        => 'Cryptographic Hash Chain verified intact. Zero delta detected across all blocks.'
        ];
    }
}
