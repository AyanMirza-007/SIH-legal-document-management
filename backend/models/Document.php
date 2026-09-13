<?php
// backend/models/Document.php
// 100% Dynamic Database-Backed Legal Document Model

require_once __DIR__ . '/../config/Database.php';

class Document {
    public static function all(array $filters = []): array {
        $pdo = Database::getConnection();
        $sql = "SELECT d.*, c.title as case_title, c.case_number FROM documents d 
                LEFT JOIN cases c ON d.case_id = c.id WHERE 1=1";
        $params = [];

        if (!empty($filters['caseId']) && $filters['caseId'] !== 'All') {
            $sql .= " AND (d.case_id = :caseId OR c.case_number = :caseId)";
            $params['caseId'] = $filters['caseId'];
        }

        if (!empty($filters['category']) && $filters['category'] !== 'All') {
            $sql .= " AND d.category = :category";
            $params['category'] = $filters['category'];
        }

        if (!empty($filters['search'])) {
            $sql .= " AND (LOWER(d.title) LIKE :search OR LOWER(d.summary) LIKE :search OR LOWER(d.category) LIKE :search)";
            $params['search'] = '%' . strtolower($filters['search']) . '%';
        }

        $sql .= " ORDER BY d.created_at DESC";
        $stmt = $pdo->prepare($sql);
        $stmt->execute($params);
        $docs = $stmt->fetchAll();

        return array_map([self::class, 'formatDocument'], $docs);
    }

    public static function findById(string $id): ?array {
        $pdo = Database::getConnection();
        $stmt = $pdo->prepare("SELECT d.*, c.title as case_title, c.case_number FROM documents d 
            LEFT JOIN cases c ON d.case_id = c.id WHERE d.id = :id LIMIT 1");
        $stmt->execute(['id' => $id]);
        $doc = $stmt->fetch();
        return $doc ? self::formatDocument($doc) : null;
    }

    public static function create(array $data): array {
        $pdo = Database::getConnection();
        $now = date('Y-m-d H:i:s');
        $id = $data['id'] ?? ('doc-' . bin2hex(random_bytes(6)));

        $stmt = $pdo->prepare("INSERT INTO documents (
            id, case_id, title, category, file_path, storage_name, encrypted_path, 
            encryption_iv, encryption_tag, is_encrypted, file_type, file_size, 
            sha256_hash, legal_hold, status, summary, content_preview, uploaded_by, created_at, updated_at
        ) VALUES (
            :id, :case_id, :title, :category, :file_path, :storage_name, :encrypted_path, 
            :encryption_iv, :encryption_tag, :is_encrypted, :file_type, :file_size, 
            :sha256_hash, :legal_hold, :status, :summary, :content_preview, :uploaded_by, :created_at, :updated_at
        )");

        $stmt->execute([
            'id'             => $id,
            'case_id'        => $data['case_id'] ?? $data['caseId'] ?? null,
            'title'          => $data['title'],
            'category'       => $data['category'] ?? 'Evidence',
            'file_path'      => $data['file_path'] ?? $data['filePath'] ?? null,
            'storage_name'   => $data['storage_name'] ?? $data['storageName'] ?? null,
            'encrypted_path' => $data['encrypted_path'] ?? $data['encryptedPath'] ?? null,
            'encryption_iv'  => $data['encryption_iv'] ?? $data['encryptionIv'] ?? null,
            'encryption_tag' => $data['encryption_tag'] ?? $data['encryptionTag'] ?? null,
            'is_encrypted'   => isset($data['is_encrypted']) ? (int)$data['is_encrypted'] : 1,
            'file_type'      => $data['file_type'] ?? $data['fileType'] ?? 'PDF',
            'file_size'      => (int)($data['file_size'] ?? $data['fileSize'] ?? 0),
            'sha256_hash'    => $data['sha256_hash'] ?? $data['sha256Hash'] ?? null,
            'legal_hold'     => isset($data['legal_hold']) ? (int)$data['legal_hold'] : 0,
            'status'         => $data['status'] ?? 'Approved',
            'summary'        => $data['summary'] ?? '',
            'content_preview'=> $data['content_preview'] ?? $data['contentPreview'] ?? '',
            'uploaded_by'    => $data['uploaded_by'] ?? $data['uploadedBy'] ?? 'System Officer',
            'created_at'     => $now,
            'updated_at'     => $now
        ]);

        return self::findById($id);
    }

    public static function delete(string $id): bool {
        $pdo = Database::getConnection();
        $doc = self::findById($id);
        if ($doc && !empty($doc['filePath']) && file_exists(__DIR__ . '/../' . $doc['filePath'])) {
            @unlink(__DIR__ . '/../' . $doc['filePath']);
        }

        $stmt = $pdo->prepare("DELETE FROM documents WHERE id = :id");
        return $stmt->execute(['id' => $id]);
    }

    public static function count(): int {
        $pdo = Database::getConnection();
        return (int)$pdo->query("SELECT COUNT(*) FROM documents")->fetchColumn();
    }

    public static function countByStatus(string $status): int {
        $pdo = Database::getConnection();
        $stmt = $pdo->prepare("SELECT COUNT(*) FROM documents WHERE status = :status");
        $stmt->execute(['status' => $status]);
        return (int)$stmt->fetchColumn();
    }

    private static function formatDocument(array $row): array {
        return [
            'id'             => $row['id'],
            'title'          => $row['title'],
            'caseId'         => $row['case_id'],
            'caseTitle'      => $row['case_title'] ?? 'General Jurisdiction',
            'caseNumber'     => $row['case_number'] ?? '',
            'category'       => $row['category'],
            'filePath'       => $row['file_path'],
            'storageName'    => $row['storage_name'] ?? null,
            'encryptedPath'  => $row['encrypted_path'] ?? null,
            'encryptionIv'   => $row['encryption_iv'] ?? null,
            'encryptionTag'  => $row['encryption_tag'] ?? null,
            'isEncrypted'    => (bool)($row['is_encrypted'] ?? false),
            'legalHold'      => (bool)($row['legal_hold'] ?? false),
            'fileType'       => $row['file_type'] ?? 'PDF',
            'fileSize'       => (int)$row['file_size'],
            'sha256Hash'     => $row['sha256_hash'],
            'status'         => $row['status'],
            'summary'        => $row['summary'],
            'contentPreview' => $row['content_preview'],
            'author'         => $row['uploaded_by'] ?? 'System Officer',
            'uploadedBy'     => $row['uploaded_by'] ?? 'System Officer',
            'uploadedAt'     => $row['created_at'],
            'createdAt'      => $row['created_at'],
            'updatedAt'      => $row['updated_at']
        ];
    }
}
