<?php
// backend/controllers/CalendarController.php

require_once __DIR__ . '/../models/CalendarEvent.php';
require_once __DIR__ . '/../models/AuditLog.php';
require_once __DIR__ . '/../utils/Response.php';
require_once __DIR__ . '/../utils/Validator.php';

class CalendarController {
    public static function index(): void {
        $events = CalendarEvent::all();
        Response::json(200, $events);
    }

    public static function store(): void {
        $input = Validator::getJsonInput();
        if (empty($input['title']) || empty($input['date'])) {
            Response::error(422, 'Event title and date are required.');
        }

        $event = CalendarEvent::create($input);

        AuditLog::create([
            'user_name' => 'Legal Officer',
            'action' => 'scheduled deadline',
            'entity_type' => 'Calendar Event',
            'entity_name' => $event['title'],
            'details' => "Scheduled {$event['type']} for case {$event['caseNumber']} on {$event['date']}."
        ]);

        Response::json(201, $event, 'Calendar deadline added successfully.');
    }

    public static function destroy(string $id): void {
        $event = CalendarEvent::findById($id);
        if (!$event) {
            Response::error(404, "Calendar event '{$id}' not found.");
        }

        CalendarEvent::delete($id);

        AuditLog::create([
            'user_name' => 'Legal Officer',
            'action' => 'removed deadline',
            'entity_type' => 'Calendar Event',
            'entity_name' => $event['title'],
            'details' => "Removed deadline: {$event['title']}."
        ]);

        Response::json(200, ['id' => $id], 'Calendar event removed successfully.');
    }
}
