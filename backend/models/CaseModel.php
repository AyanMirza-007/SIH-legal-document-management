<?php
// backend/models/CaseModel.php

require_once __DIR__ . '/../config/Database.php';

class CaseModel {
    public static function all(array $filters = []): array {
        $pdo = Database::getConnection();
        $sql = "SELECT c.*, (SELECT COUNT(*) FROM documents d WHERE d.case_id = c.id) as real_doc_count FROM cases c WHERE 1=1";
        $params = [];

        if (!empty($filters['search'])) {
            $sql .= " AND (LOWER(c.title) LIKE :search OR LOWER(c.case_number) LIKE :search OR LOWER(c.description) LIKE :search)";
            $params['search'] = '%' . strtolower($filters['search']) . '%';
        }

        if (!empty($filters['status']) && $filters['status'] !== 'All') {
            $sql .= " AND c.status = :status";
            $params['status'] = $filters['status'];
        }

        if (!empty($filters['priority']) && $filters['priority'] !== 'All') {
            $sql .= " AND c.priority = :priority";
            $params['priority'] = $filters['priority'];
        }

        $sql .= " ORDER BY c.created_at DESC";
        $stmt = $pdo->prepare($sql);
        $stmt->execute($params);
        $cases = $stmt->fetchAll();

        // Format field names to match frontend camelCase expectations
        return array_map([self::class, 'formatCase'], $cases);
    }

    public static function findById(string $id): ?array {
        $pdo = Database::getConnection();
        $stmt = $pdo->prepare("SELECT * FROM cases WHERE id = :id OR case_number = :caseNumber LIMIT 1");
        $stmt->execute(['id' => $id, 'caseNumber' => $id]);
        $case = $stmt->fetch();
        if (!$case) {
            return null;
        }

        // Fetch associated documents
        $docStmt = $pdo->prepare("SELECT * FROM documents WHERE case_id = :caseId ORDER BY created_at DESC");
        $docStmt->execute(['caseId' => $case['id']]);
        $documents = $docStmt->fetchAll();

        // Fetch associated evidence
        $evStmt = $pdo->prepare("SELECT * FROM evidence WHERE case_id = :caseId ORDER BY created_at DESC");
        $evStmt->execute(['caseId' => $case['id']]);
        $evidence = $evStmt->fetchAll();

        $formatted = self::formatCase($case);
        $formatted['documents'] = $documents;
        $formatted['evidence'] = $evidence;

        return $formatted;
    }

    public static function create(array $data): array {
        $pdo = Database::getConnection();
        $now = date('Y-m-d H:i:s');
        $id = $data['id'] ?? ('case-' . bin2hex(random_bytes(6)));
        
        // Generate default case number if omitted
        $caseNumber = $data['case_number'] ?? $data['caseNumber'] ?? ('CASE-2026-' . rand(100, 999));

        $stmt = $pdo->prepare("INSERT INTO cases (id, case_number, title, description, court, judge, client_name, lead_attorney, status, priority, filing_date, next_hearing, documents_count, created_at, updated_at)
            VALUES (:id, :case_number, :title, :description, :court, :judge, :client_name, :lead_attorney, :status, :priority, :filing_date, :next_hearing, :documents_count, :created_at, :updated_at)");

        $stmt->execute([
            'id' => $id,
            'case_number' => $caseNumber,
            'title' => $data['title'],
            'description' => $data['description'] ?? '',
            'court' => $data['court'] ?? 'High Court of Judicature',
            'judge' => $data['judge'] ?? 'Designated Bench',
            'client_name' => $data['client_name'] ?? $data['clientName'] ?? 'State / Complainant',
            'lead_attorney' => $data['lead_attorney'] ?? $data['leadAttorney'] ?? 'Officer A',
            'status' => $data['status'] ?? 'Active',
            'priority' => $data['priority'] ?? 'Medium',
            'filing_date' => $data['filing_date'] ?? $data['filingDate'] ?? date('Y-m-d'),
            'next_hearing' => $data['next_hearing'] ?? $data['nextHearing'] ?? date('Y-m-d', strtotime('+30 days')),
            'documents_count' => 0,
            'created_at' => $now,
            'updated_at' => $now
        ]);

        return self::findById($id);
    }

    public static function update(string $id, array $data): ?array {
        $pdo = Database::getConnection();
        $case = self::findById($id);
        if (!$case) {
            return null;
        }

        $now = date('Y-m-d H:i:s');
        $stmt = $pdo->prepare("UPDATE cases SET 
            title = COALESCE(:title, title),
            description = COALESCE(:description, description),
            court = COALESCE(:court, court),
            judge = COALESCE(:judge, judge),
            client_name = COALESCE(:client_name, client_name),
            lead_attorney = COALESCE(:lead_attorney, lead_attorney),
            status = COALESCE(:status, status),
            priority = COALESCE(:priority, priority),
            filing_date = COALESCE(:filing_date, filing_date),
            next_hearing = COALESCE(:next_hearing, next_hearing),
            updated_at = :updated_at
            WHERE id = :id");

        $stmt->execute([
            'id' => $case['id'],
            'title' => $data['title'] ?? null,
            'description' => $data['description'] ?? null,
            'court' => $data['court'] ?? null,
            'judge' => $data['judge'] ?? null,
            'client_name' => $data['client_name'] ?? $data['clientName'] ?? null,
            'lead_attorney' => $data['lead_attorney'] ?? $data['leadAttorney'] ?? null,
            'status' => $data['status'] ?? null,
            'priority' => $data['priority'] ?? null,
            'filing_date' => $data['filing_date'] ?? $data['filingDate'] ?? null,
            'next_hearing' => $data['next_hearing'] ?? $data['nextHearing'] ?? null,
            'updated_at' => $now
        ]);

        return self::findById($case['id']);
    }

    public static function delete(string $id): bool {
        $pdo = Database::getConnection();
        $stmt = $pdo->prepare("DELETE FROM cases WHERE id = :id");
        return $stmt->execute(['id' => $id]);
    }

    public static function stats(): array {
        $pdo = Database::getConnection();
        $total = (int)$pdo->query("SELECT COUNT(*) FROM cases")->fetchColumn();
        $active = (int)$pdo->query("SELECT COUNT(*) FROM cases WHERE status = 'Active'")->fetchColumn();
        $inCourt = (int)$pdo->query("SELECT COUNT(*) FROM cases WHERE status = 'In Court'")->fetchColumn();
        $closed = (int)$pdo->query("SELECT COUNT(*) FROM cases WHERE status = 'Closed'")->fetchColumn();

        return [
            'total' => $total,
            'active' => $active,
            'inCourt' => $inCourt,
            'closed' => $closed
        ];
    }

    private static function formatCase(array $row): array {
        return [
            'id' => $row['id'],
            'caseNumber' => $row['case_number'],
            'title' => $row['title'],
            'description' => $row['description'],
            'court' => $row['court'],
            'judge' => $row['judge'],
            'clientName' => $row['client_name'],
            'leadAttorney' => $row['lead_attorney'],
            'status' => $row['status'],
            'priority' => $row['priority'],
            'filingDate' => $row['filing_date'],
            'nextHearing' => $row['next_hearing'],
            'documentsCount' => (int)($row['real_doc_count'] ?? $row['documents_count'] ?? 0),
            'createdAt' => $row['created_at'],
            'updatedAt' => $row['updated_at']
        ];
    }
}
