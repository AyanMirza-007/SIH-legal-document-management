<?php
// backend/models/AuditLog.php
// 100% Dynamic Database-Backed Cryptographic Audit Log Model

require_once __DIR__ . '/../config/Database.php';

class AuditLog {
    public static function all(array $filters = []): array {
        $pdo = Database::getConnection();
        $sql = "SELECT * FROM audit_logs WHERE 1=1";
        $params = [];

        if (!empty($filters['action']) && $filters['action'] !== 'All') {
            $sql .= " AND action = :action";
            $params['action'] = $filters['action'];
        }

        if (!empty($filters['search'])) {
            $sql .= " AND (LOWER(user_name) LIKE :search OR LOWER(entity_name) LIKE :search OR LOWER(details) LIKE :search OR LOWER(resource_id) LIKE :search)";
            $params['search'] = '%' . strtolower($filters['search']) . '%';
        }

        $sql .= " ORDER BY created_at DESC LIMIT 100";
        $stmt = $pdo->prepare($sql);
        $stmt->execute($params);
        $logs = $stmt->fetchAll();

        return array_map([self::class, 'formatLog'], $logs);
    }

    public static function create(array $data): array {
        require_once __DIR__ . '/../services/AuditService.php';
        return AuditService::log($data);
    }

    public static function exportCsv(): void {
        $logs = self::all();
        
        header('Content-Type: text/csv; charset=utf-8');
        header('Content-Disposition: attachment; filename="sdms_audit_trail_' . date('Ymd_His') . '.csv"');
        
        $output = fopen('php://output', 'w');
        fputcsv($output, ['ID', 'Timestamp', 'User ID', 'Officer / User', 'Action', 'Module', 'Resource ID', 'IP Address', 'Previous Hash', 'Current Hash / Seal', 'Status', 'Details']);

        foreach ($logs as $log) {
            fputcsv($output, [
                $log['id'],
                $log['createdAt'],
                $log['userId'] ?? 'system',
                $log['officer'],
                $log['action'],
                $log['module'] ?? ($log['entityType'] ?? 'General'),
                $log['resourceId'] ?? ($log['document'] ?? ''),
                $log['ipAddress'] ?? '127.0.0.1',
                $log['previousHash'] ?? '',
                $log['currentHash'] ?? $log['hash'],
                $log['status'] ?? 'Success',
                $log['details'] ?? ''
            ]);
        }

        fclose($output);
        exit;
    }

    public static function formatLog(array $row): array {
        $ts = strtotime($row['created_at']);
        return [
            'id'           => $row['id'],
            'userId'       => $row['user_id'] ?? null,
            'officer'      => $row['user_name'],
            'action'       => $row['action'],
            'document'     => $row['entity_name'] ?? ($row['resource_id'] ?? ''),
            'resourceId'   => $row['resource_id'] ?? ($row['entity_name'] ?? ''),
            'module'       => $row['module'] ?? ($row['entity_type'] ?? 'General'),
            'entityType'   => $row['entity_type'] ?? ($row['module'] ?? 'General'),
            'ipAddress'    => $row['ip_address'],
            'userAgent'    => $row['user_agent'] ?? 'DocSecure SDMS Client',
            'details'      => $row['details'],
            'hash'         => $row['current_hash'] ?? $row['sha256_seal'],
            'currentHash'  => $row['current_hash'] ?? $row['sha256_seal'],
            'previousHash' => $row['previous_hash'] ?? null,
            'status'       => $row['status'],
            'time'         => date('h:i A', $ts),
            'date'         => date('d-m-Y', $ts),
            'createdAt'    => $row['created_at']
        ];
    }
}
