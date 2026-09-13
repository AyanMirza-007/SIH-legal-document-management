<?php
// backend/models/Evidence.php

require_once __DIR__ . '/../config/Database.php';

class Evidence {
    public static function all(array $filters = []): array {
        $pdo = Database::getConnection();
        $sql = "SELECT e.*, c.title as case_title, c.case_number FROM evidence e 
                LEFT JOIN cases c ON e.case_id = c.id WHERE 1=1";
        $params = [];

        if (!empty($filters['caseId']) && $filters['caseId'] !== 'All') {
            $sql .= " AND (e.case_id = :caseId OR c.case_number = :caseId)";
            $params['caseId'] = $filters['caseId'];
        }

        if (!empty($filters['search'])) {
            $sql .= " AND (LOWER(e.name) LIKE :search OR LOWER(e.evidence_number) LIKE :search OR LOWER(e.type) LIKE :search)";
            $params['search'] = '%' . strtolower($filters['search']) . '%';
        }

        $sql .= " ORDER BY e.created_at DESC";
        $stmt = $pdo->prepare($sql);
        $stmt->execute($params);
        $items = $stmt->fetchAll();

        return array_map([self::class, 'formatEvidence'], $items);
    }

    public static function findById(string $id): ?array {
        $pdo = Database::getConnection();
        $stmt = $pdo->prepare("SELECT e.*, c.title as case_title, c.case_number FROM evidence e 
            LEFT JOIN cases c ON e.case_id = c.id WHERE e.id = :id OR e.evidence_number = :evNum LIMIT 1");
        $stmt->execute(['id' => $id, 'evNum' => $id]);
        $item = $stmt->fetch();
        if (!$item) {
            return null;
        }

        $formatted = self::formatEvidence($item);
        $formatted['custodyTimeline'] = self::getCustodyLogs($item['id']);
        return $formatted;
    }

    public static function create(array $data): array {
        $pdo = Database::getConnection();
        $now = date('Y-m-d H:i:s');
        $id = $data['id'] ?? ('evd-' . bin2hex(random_bytes(6)));
        $evidenceNumber = $data['evidence_number'] ?? $data['evidenceNumber'] ?? ('EV-' . rand(100, 999));
        $caseId = $data['case_id'] ?? $data['caseId'] ?? null;
        $documentId = $data['document_id'] ?? $data['documentId'] ?? null;
        $filePath = $data['file_path'] ?? $data['filePath'] ?? null;
        $fileType = $data['file_type'] ?? $data['fileType'] ?? null;
        $mimeType = $data['mime_type'] ?? $data['mimeType'] ?? null;

        $base = [
            'id' => $id,
            'evidence_number' => $evidenceNumber,
            'case_id' => $caseId,
            'name' => $data['name'],
            'type' => $data['type'] ?? 'Digital Evidence',
            'collected_by' => $data['collected_by'] ?? $data['collectedBy'] ?? 'Officer A',
            'collected_date' => $data['collected_date'] ?? $data['collectedDate'] ?? $now,
            'sha256_hash' => $data['sha256_hash'] ?? $data['sha256Hash'] ?? hash('sha256', $evidenceNumber . microtime()),
            'current_location' => $data['current_location'] ?? $data['currentLocation'] ?? 'Evidence Locker',
            'status' => $data['status'] ?? 'Verified',
            'file_size' => $data['file_size'] ?? $data['fileSize'] ?? '12.4 MB',
            'notes' => $data['notes'] ?? '',
            'is_tampered' => 0,
            'created_at' => $now,
            'document_id' => $documentId,
            'file_path' => $filePath,
            'file_type' => $fileType,
            'mime_type' => $mimeType,
        ];

        try {
            $sql = "INSERT INTO evidence (id, evidence_number, case_id, name, type, collected_by, collected_date, sha256_hash, current_location, status, file_size, notes, is_tampered, created_at, document_id, file_path, file_type, mime_type)
                VALUES (:id, :evidence_number, :case_id, :name, :type, :collected_by, :collected_date, :sha256_hash, :current_location, :status, :file_size, :notes, :is_tampered, :created_at, :document_id, :file_path, :file_type, :mime_type)";

            $stmt = $pdo->prepare($sql);
            $stmt->execute([
                'id' => $base['id'],
                'evidence_number' => $base['evidence_number'],
                'case_id' => $base['case_id'],
                'name' => $base['name'],
                'type' => $base['type'],
                'collected_by' => $base['collected_by'],
                'collected_date' => $base['collected_date'],
                'sha256_hash' => $base['sha256_hash'],
                'current_location' => $base['current_location'],
                'status' => $base['status'],
                'file_size' => $base['file_size'],
                'notes' => $base['notes'],
                'is_tampered' => $base['is_tampered'],
                'created_at' => $base['created_at'],
                'document_id' => $base['document_id'],
                'file_path' => $base['file_path'],
                'file_type' => $base['file_type'],
                'mime_type' => $base['mime_type'],
            ]);
        } catch (PDOException $e) {
            if (str_contains($e->getMessage(), 'Unknown column') || str_contains($e->getMessage(), 'does not exist')) {
                $stmt = $pdo->prepare("INSERT INTO evidence (id, evidence_number, case_id, name, type, collected_by, collected_date, sha256_hash, current_location, status, file_size, notes, is_tampered, created_at)
                    VALUES (:id, :evidence_number, :case_id, :name, :type, :collected_by, :collected_date, :sha256_hash, :current_location, :status, :file_size, :notes, :is_tampered, :created_at)");
                $stmt->execute([
                    'id' => $base['id'],
                    'evidence_number' => $base['evidence_number'],
                    'case_id' => $base['case_id'],
                    'name' => $base['name'],
                    'type' => $base['type'],
                    'collected_by' => $base['collected_by'],
                    'collected_date' => $base['collected_date'],
                    'sha256_hash' => $base['sha256_hash'],
                    'current_location' => $base['current_location'],
                    'status' => $base['status'],
                    'file_size' => $base['file_size'],
                    'notes' => $base['notes'],
                    'is_tampered' => $base['is_tampered'],
                    'created_at' => $base['created_at'],
                ]);
            } else {
                throw $e;
            }
        }

        return self::findById($id);
    }

    public static function getCustodyLogs(string $evidenceId): array {
        $pdo = Database::getConnection();
        $stmt = $pdo->prepare("SELECT * FROM custody_logs WHERE evidence_id = :evidenceId ORDER BY transfer_date ASC");
        $stmt->execute(['evidenceId' => $evidenceId]);
        return $stmt->fetchAll();
    }

    public static function addCustodyLog(array $data): array {
        $pdo = Database::getConnection();
        $now = date('Y-m-d H:i:s');
        $id = 'cst-' . bin2hex(random_bytes(6));

        $stmt = $pdo->prepare("INSERT INTO custody_logs (id, evidence_id, from_person, to_person, transfer_date, purpose, location, signature, created_at)
            VALUES (:id, :evidence_id, :from_person, :to_person, :transfer_date, :purpose, :location, :signature, :created_at)");

        $stmt->execute([
            'id' => $id,
            'evidence_id' => $data['evidence_id'] ?? $data['evidenceId'],
            'from_person' => $data['from_person'] ?? $data['fromPerson'],
            'to_person' => $data['to_person'] ?? $data['toPerson'],
            'transfer_date' => $data['transfer_date'] ?? $data['transferDate'] ?? $now,
            'purpose' => $data['purpose'],
            'location' => $data['location'],
            'signature' => $data['signature'] ?? ('SIG-' . strtoupper(bin2hex(random_bytes(8)))),
            'created_at' => $now
        ]);

        // Update evidence current location
        $upd = $pdo->prepare("UPDATE evidence SET current_location = :location WHERE id = :id");
        $upd->execute([
            'location' => $data['location'],
            'id' => $data['evidence_id'] ?? $data['evidenceId']
        ]);

        return [
            'id' => $id,
            'evidenceId' => $data['evidence_id'] ?? $data['evidenceId'],
            'fromPerson' => $data['from_person'] ?? $data['fromPerson'],
            'toPerson' => $data['to_person'] ?? $data['toPerson'],
            'transferDate' => $data['transfer_date'] ?? $data['transferDate'] ?? $now,
            'purpose' => $data['purpose'],
            'location' => $data['location'],
            'signature' => $data['signature'] ?? 'VERIFIED_DIGITAL_SIG'
        ];
    }

    public static function setTampered(string $id, bool $tampered): bool {
        $pdo = Database::getConnection();
        $stmt = $pdo->prepare("UPDATE evidence SET is_tampered = :tampered WHERE id = :id OR evidence_number = :id");
        return $stmt->execute([
            'tampered' => $tampered ? 1 : 0,
            'id' => $id
        ]);
    }

    public static function updateStatus(string $id, string $status): bool {
        $pdo = Database::getConnection();
        $stmt = $pdo->prepare("UPDATE evidence SET status = :status WHERE id = :id OR evidence_number = :id");
        return $stmt->execute([
            'status' => $status,
            'id' => $id,
        ]);
    }

    public static function tamperedCount(): int {
        $pdo = Database::getConnection();
        $stmt = $pdo->query("SELECT COUNT(*) FROM evidence WHERE is_tampered = 1 OR status = 'Compromised'");
        return (int)$stmt->fetchColumn();
    }

    private static function formatEvidence(array $row): array {
        return [
            'id' => $row['id'],
            'evidenceNumber' => $row['evidence_number'],
            'name' => $row['name'],
            'caseId' => $row['case_id'],
            'caseTitle' => $row['case_title'] ?? 'General Investigation',
            'caseNumber' => $row['case_number'] ?? '',
            'type' => $row['type'],
            'collectedBy' => $row['collected_by'],
            'collectedDate' => $row['collected_date'],
            'hash' => $row['sha256_hash'],
            'currentLocation' => $row['current_location'],
            'status' => $row['status'],
            'fileSize' => $row['file_size'],
            'notes' => $row['notes'],
            'tampered' => (bool)$row['is_tampered'],
            'createdAt' => $row['created_at'],
            'documentId' => $row['document_id'] ?? null,
            'filePath' => $row['file_path'] ?? null,
            'fileType' => $row['file_type'] ?? null,
            'mimeType' => $row['mime_type'] ?? null,
        ];
    }
}
