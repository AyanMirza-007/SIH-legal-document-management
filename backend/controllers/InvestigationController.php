<?php
// backend/controllers/InvestigationController.php

require_once __DIR__ . '/../models/Investigation.php';
require_once __DIR__ . '/../models/AuditLog.php';
require_once __DIR__ . '/../utils/Response.php';
require_once __DIR__ . '/../utils/Validator.php';

class InvestigationController {
    public static function index(): void {
        $invs = Investigation::all();
        Response::json(200, $invs);
    }

    public static function show(string $id): void {
        $inv = Investigation::findById($id);
        if (!$inv) {
            Response::error(404, "Investigation '{$id}' not found.");
        }
        Response::json(200, $inv);
    }

    public static function store(): void {
        $input = Validator::getJsonInput();
        if (empty($input['title'])) {
            Response::error(422, 'Investigation title is required.');
        }

        $inv = Investigation::create($input);

        AuditLog::create([
            'user_name' => 'Forensic Examiner',
            'action' => 'launched investigation',
            'entity_type' => 'Investigation Room',
            'entity_name' => $inv['title'],
            'details' => "Launched forensic investigation room for case {$inv['caseNumber']}."
        ]);

        Response::json(201, $inv, 'Investigation room launched successfully.');
    }

    public static function addNote(string $id): void {
        $inv = Investigation::findById($id);
        if (!$inv) {
            Response::error(404, "Investigation '{$id}' not found.");
        }

        $input = Validator::getJsonInput();
        if (empty($input['content'])) {
            Response::error(422, 'Note content is required.');
        }

        $author = $input['author'] ?? 'Forensic Examiner';
        $note = Investigation::addNote($id, $author, $input['content']);

        AuditLog::create([
            'user_name' => $author,
            'action' => 'recorded examiner note',
            'entity_type' => 'Investigation Note',
            'entity_name' => $inv['title'],
            'details' => "Added timestamped custody entry to room {$id}."
        ]);

        Response::json(201, $note, 'Examiner note recorded.');
    }

    public static function destroy(string $id): void {
        $inv = Investigation::findById($id);
        if (!$inv) {
            Response::error(404, "Investigation '{$id}' not found.");
        }

        Investigation::delete($id);

        AuditLog::create([
            'user_name' => 'System Administrator',
            'action' => 'archived investigation',
            'entity_type' => 'Investigation Room',
            'entity_name' => $inv['title'],
            'details' => "Closed and archived investigation room {$id}."
        ]);

        Response::json(200, ['id' => $id], 'Investigation room removed.');
    }
}
