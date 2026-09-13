<?php
// backend/controllers/AuditController.php
// Enterprise Cryptographic Audit Trail Controller

require_once __DIR__ . '/../models/AuditLog.php';
require_once __DIR__ . '/../services/AuditService.php';
require_once __DIR__ . '/../middleware/AuthMiddleware.php';
require_once __DIR__ . '/../middleware/PermissionMiddleware.php';
require_once __DIR__ . '/../utils/Response.php';
require_once __DIR__ . '/../utils/Validator.php';

class AuditController {
    public static function index(): void {
        AuthMiddleware::handle();
        PermissionMiddleware::handle('audit.view');

        $filters = [
            'action' => $_GET['action'] ?? null,
            'search' => $_GET['search'] ?? null,
        ];

        $logs = AuditLog::all($filters);
        Response::json(200, $logs);
    }

    public static function store(): void {
        $user = AuthMiddleware::handle();
        $input = Validator::getJsonInput();

        $action = $input['action'] ?? 'ACTION';
        $entityName = $input['entity_name'] ?? $input['entityName'] ?? 'Record';

        $log = AuditService::log([
            'user_id'     => $user['id'],
            'user_name'   => $user['name'],
            'action'      => $action,
            'module'      => $input['entity_type'] ?? $input['entityType'] ?? 'General',
            'resource_id' => $entityName,
            'description' => $input['details'] ?? 'Manually registered audit transaction.'
        ]);

        Response::json(201, $log, 'Audit event recorded into cryptographic hash chain.');
    }

    public static function export(): void {
        AuthMiddleware::handle();
        PermissionMiddleware::handle('audit.export');

        AuditLog::exportCsv();
    }
}
