<?php
// backend/models/CalendarEvent.php

require_once __DIR__ . '/../config/Database.php';

class CalendarEvent {
    public static function all(): array {
        $pdo = Database::getConnection();
        $stmt = $pdo->query("SELECT * FROM calendar_events ORDER BY event_date ASC");
        $rows = $stmt->fetchAll();

        return array_map([self::class, 'formatEvent'], $rows);
    }

    public static function findById(string $id): ?array {
        $pdo = Database::getConnection();
        $stmt = $pdo->prepare("SELECT * FROM calendar_events WHERE id = :id LIMIT 1");
        $stmt->execute(['id' => $id]);
        $row = $stmt->fetch();
        return $row ? self::formatEvent($row) : null;
    }

    public static function create(array $data): array {
        $pdo = Database::getConnection();
        $id = $data['id'] ?? ('evt-' . bin2hex(random_bytes(6)));
        $now = date('Y-m-d H:i:s');
        $eventDate = $data['event_date'] ?? $data['date'] ?? date('Y-m-d H:i:s', strtotime('+7 days'));

        $diffDays = (int)ceil((strtotime($eventDate) - time()) / 86400);

        $stmt = $pdo->prepare("INSERT INTO calendar_events (id, title, type, court, judge, case_number, case_title, event_date, days_left, priority, notes, created_at)
            VALUES (:id, :title, :type, :court, :judge, :case_number, :case_title, :event_date, :days_left, :priority, :notes, :created_at)");

        $stmt->execute([
            'id' => $id,
            'title' => $data['title'],
            'type' => $data['type'] ?? 'Hearing',
            'court' => $data['court'] ?? '',
            'judge' => $data['judge'] ?? '',
            'case_number' => $data['case_number'] ?? $data['caseNumber'] ?? '',
            'case_title' => $data['case_title'] ?? $data['caseTitle'] ?? '',
            'event_date' => $eventDate,
            'days_left' => $diffDays,
            'priority' => $data['priority'] ?? 'High',
            'notes' => $data['notes'] ?? $data['description'] ?? '',
            'created_at' => $now
        ]);

        return self::findById($id);
    }

    public static function delete(string $id): bool {
        $pdo = Database::getConnection();
        $stmt = $pdo->prepare("DELETE FROM calendar_events WHERE id = :id");
        return $stmt->execute(['id' => $id]);
    }

    public static function formatEvent(array $row): array {
        $eventDate = $row['event_date'];
        $diffDays = (int)ceil((strtotime($eventDate) - time()) / 86400);

        return [
            'id' => $row['id'],
            'title' => $row['title'],
            'type' => $row['type'],
            'court' => $row['court'],
            'judge' => $row['judge'],
            'caseNumber' => $row['case_number'],
            'caseTitle' => $row['case_title'],
            'date' => $row['event_date'],
            'daysLeft' => $diffDays,
            'priority' => $row['priority'],
            'notes' => $row['notes'],
            'description' => $row['notes'],
            'createdAt' => $row['created_at']
        ];
    }
}
