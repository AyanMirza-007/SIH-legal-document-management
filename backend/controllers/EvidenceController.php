<?php
// backend/controllers/EvidenceController.php

require_once __DIR__ . '/../models/Evidence.php';
require_once __DIR__ . '/../models/AuditLog.php';
require_once __DIR__ . '/../controllers/DocumentController.php';
require_once __DIR__ . '/../middleware/AuthMiddleware.php';
require_once __DIR__ . '/../middleware/PermissionMiddleware.php';
require_once __DIR__ . '/../services/EvidenceIntegrityService.php';
require_once __DIR__ . '/../utils/Response.php';
require_once __DIR__ . '/../utils/Validator.php';
require_once __DIR__ . '/../config/Auth.php';

class EvidenceController {
    public static function index(): void {
        $filters = [
            'caseId' => $_GET['caseId'] ?? $_GET['case_id'] ?? null,
            'search' => $_GET['search'] ?? null,
        ];

        $items = Evidence::all($filters);
        Response::json(200, $items);
    }

    public static function show(string $id): void {
        $item = Evidence::findById($id);
        if (!$item) {
            Response::error(404, "Evidence item '{$id}' not found.");
        }

        Response::json(200, $item);
    }

    public static function preview(string $id): void {
        AuthMiddleware::handle();
        PermissionMiddleware::handle('evidence.view');

        $item = Evidence::findById($id);
        if (!$item) {
            Response::error(404, "Evidence '{$id}' not found.");
        }

        if (empty($item['documentId'])) {
            Response::error(404, "Evidence '{$id}' has no attached file to preview.");
        }

        DocumentController::preview($item['documentId']);
    }

    public static function download(string $id): void {
        AuthMiddleware::handle();
        PermissionMiddleware::handle('evidence.download');

        $item = Evidence::findById($id);
        if (!$item) {
            Response::error(404, "Evidence '{$id}' not found.");
        }

        if (empty($item['documentId'])) {
            Response::error(404, "Evidence '{$id}' has no attached file to download.");
        }

        DocumentController::download($item['documentId']);
    }

    public static function store(): void {
        $input = Validator::getJsonInput();

        $errors = Validator::validate($input, [
            'name' => 'required|min:3'
        ]);

        if (!empty($errors)) {
            Response::error(422, 'Validation failed', $errors);
        }

        $user = Auth::user();
        $officerName = $user['name'] ?? ($input['collected_by'] ?? $input['collectedBy'] ?? 'Officer A');

        $evidence = Evidence::create($input);

        // Record audit log
        AuditLog::create([
            'user_name' => $officerName,
            'action' => 'ingested evidence',
            'entity_type' => 'Forensic Evidence',
            'entity_name' => $evidence['evidenceNumber'] . ': ' . $evidence['name'],
            'sha256_seal' => $evidence['hash'],
            'details' => "Forensic evidence registered with cryptographic seal: {$evidence['hash']}"
        ]);

        Response::json(201, $evidence, "Evidence '{$evidence['evidenceNumber']}' secured.");
    }

    public static function addCustody(string $id): void {
        $input = Validator::getJsonInput();

        $errors = Validator::validate($input, [
            'toPerson' => 'required',
            'purpose'  => 'required',
            'location' => 'required'
        ]);

        if (!empty($errors)) {
            Response::error(422, 'Validation failed', $errors);
        }

        $evidence = Evidence::findById($id);
        if (!$evidence) {
            Response::error(404, "Evidence '{$id}' not found.");
        }

        $user = Auth::user();
        $fromPerson = $input['fromPerson'] ?? $input['from_person'] ?? ($user['name'] ?? 'Officer A');

        $log = Evidence::addCustodyLog([
            'evidence_id' => $evidence['id'],
            'from_person' => $fromPerson,
            'to_person'   => $input['toPerson'] ?? $input['to_person'],
            'transfer_date' => $input['transferDate'] ?? $input['transfer_date'] ?? date('Y-m-d H:i:s'),
            'purpose'     => $input['purpose'],
            'location'    => $input['location'],
            'signature'   => $input['signature'] ?? ('SIG-' . strtoupper(bin2hex(random_bytes(8))))
        ]);

        // Record audit trail (Step 10)
        AuditLog::create([
            'user_name' => $fromPerson,
            'action' => 'transferred evidence custody',
            'entity_type' => 'Chain of Custody',
            'entity_name' => $evidence['evidenceNumber'],
            'details' => "Custody transferred to: {$log['toPerson']} at {$log['location']} ({$log['purpose']})"
        ]);

        Response::json(201, $log, "Chain of custody transfer event logged successfully.");
    }

    public static function verifyTamper(string $id): void {
        AuthMiddleware::handle();
        PermissionMiddleware::handle('evidence.view');

        $evidence = Evidence::findById($id);
        if (!$evidence) {
            Response::error(404, "Evidence '{$id}' not found.");
        }

        $result = EvidenceIntegrityService::verifyEvidence($id);

        if (!empty($result['errors'])) {
            Response::json(200, [
                'evidenceId' => $id,
                'tampered' => true,
                'status' => 'Compromised',
                'hash' => $result['hash'] ?? $evidence['hash'] ?? '',
                'errors' => $result['errors'],
                'warnings' => $result['warnings'] ?? [],
                'verified' => false,
            ], 'Integrity violation flagged.');
        }

        Response::json(200, [
            'evidenceId' => $id,
            'tampered' => false,
            'status' => 'Verified',
            'hash' => $result['hash'] ?? $evidence['hash'] ?? '',
            'errors' => [],
            'warnings' => $result['warnings'] ?? [],
            'verified' => true,
        ], 'Evidence seal verified intact.');
    }
}
