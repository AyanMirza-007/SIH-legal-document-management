<?php
// backend/models/Investigation.php

require_once __DIR__ . '/../config/Database.php';

class Investigation {
    public static function all(): array {
        $pdo = Database::getConnection();
        $stmt = $pdo->query("SELECT * FROM investigations ORDER BY created_at DESC");
        $rows = $stmt->fetchAll();
        return array_map([self::class, 'formatInvestigation'], $rows);
    }

    public static function findById(string $id): ?array {
        $pdo = Database::getConnection();
        $stmt = $pdo->prepare("SELECT * FROM investigations WHERE id = :id LIMIT 1");
        $stmt->execute(['id' => $id]);
        $row = $stmt->fetch();
        if (!$row) {
            return null;
        }

        $formatted = self::formatInvestigation($row);
        $formatted['notes'] = self::getNotes($id);
        return $formatted;
    }

    public static function create(array $data): array {
        $pdo = Database::getConnection();
        $id = $data['id'] ?? ('inv-' . bin2hex(random_bytes(6)));
        $now = date('Y-m-d H:i:s');

        $stmt = $pdo->prepare("INSERT INTO investigations (id, title, case_number, case_title, lead_investigator, status, evidence_items, integrity_status, description, created_at)
            VALUES (:id, :title, :case_number, :case_title, :lead_investigator, :status, :evidence_items, :integrity_status, :description, :created_at)");

        $stmt->execute([
            'id' => $id,
            'title' => $data['title'],
            'case_number' => $data['case_number'] ?? $data['caseNumber'] ?? 'CASE-2026-001',
            'case_title' => $data['case_title'] ?? $data['caseTitle'] ?? 'Litigation Discovery',
            'lead_investigator' => $data['lead_investigator'] ?? $data['leadInvestigator'] ?? 'Digital Forensics Unit',
            'status' => $data['status'] ?? 'In Progress',
            'evidence_items' => (int)($data['evidence_items'] ?? $data['evidenceItems'] ?? 1),
            'integrity_status' => $data['integrity_status'] ?? $data['integrityStatus'] ?? 'Verified',
            'description' => $data['description'] ?? '',
            'created_at' => $now
        ]);

        return self::findById($id);
    }

    public static function delete(string $id): bool {
        $pdo = Database::getConnection();
        $stmt = $pdo->prepare("DELETE FROM investigations WHERE id = :id");
        return $stmt->execute(['id' => $id]);
    }

    public static function getNotes(string $investigationId): array {
        $pdo = Database::getConnection();
        $stmt = $pdo->prepare("SELECT * FROM investigation_notes WHERE investigation_id = :id ORDER BY created_at ASC");
        $stmt->execute(['id' => $investigationId]);
        return $stmt->fetchAll();
    }

    public static function addNote(string $investigationId, string $author, string $content): array {
        $pdo = Database::getConnection();
        $id = 'note-' . bin2hex(random_bytes(6));
        $now = date('Y-m-d H:i:s');

        $stmt = $pdo->prepare("INSERT INTO investigation_notes (id, investigation_id, author, content, created_at)
            VALUES (:id, :investigation_id, :author, :content, :created_at)");

        $stmt->execute([
            'id' => $id,
            'investigation_id' => $investigationId,
            'author' => $author,
            'content' => $content,
            'created_at' => $now
        ]);

        return [
            'id' => $id,
            'investigation_id' => $investigationId,
            'author' => $author,
            'content' => $content,
            'time' => substr($now, 0, 16),
            'created_at' => $now
        ];
    }

    public static function formatInvestigation(array $row): array {
        return [
            'id' => $row['id'],
            'title' => $row['title'],
            'caseNumber' => $row['case_number'],
            'caseTitle' => $row['case_title'],
            'leadInvestigator' => $row['lead_investigator'],
            'status' => $row['status'],
            'evidenceItems' => (int)$row['evidence_items'],
            'integrityStatus' => $row['integrity_status'],
            'description' => $row['description'],
            'startedDate' => $row['created_at'],
            'createdAt' => $row['created_at']
        ];
    }
}
