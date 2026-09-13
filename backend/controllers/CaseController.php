<?php
// backend/controllers/CaseController.php
// Enterprise Case & Docket Controller with IDOR Protection and Legal Hold Enforcement

require_once __DIR__ . '/../models/CaseModel.php';
require_once __DIR__ . '/../services/AuditService.php';
require_once __DIR__ . '/../middleware/AuthMiddleware.php';
require_once __DIR__ . '/../middleware/PermissionMiddleware.php';
require_once __DIR__ . '/../utils/Response.php';
require_once __DIR__ . '/../utils/Validator.php';
require_once __DIR__ . '/../utils/SecurityHelper.php';
require_once __DIR__ . '/../utils/Logger.php';

class CaseController {
    public static function index(): void {
        $user = AuthMiddleware::handle();
        PermissionMiddleware::handle('case.view');

        $filters = [
            'search'   => $_GET['search'] ?? null,
            'status'   => $_GET['status'] ?? null,
            'priority' => $_GET['priority'] ?? null,
        ];

        $cases = CaseModel::all($filters);

        // Filter based on IDOR resource clearance for non-administrative roles
        $authorizedCases = array_filter($cases, function ($c) use ($user) {
            return SecurityHelper::verifyResourceAccess($user, 'case', $c['id']);
        });

        Response::json(200, array_values($authorizedCases));
    }

    public static function show(string $id): void {
        $user = AuthMiddleware::handle();
        PermissionMiddleware::handle('case.view');

        $case = CaseModel::findById($id);
        if (!$case) {
            Response::error(404, "Investigation case '{$id}' not found.");
        }

        // IDOR Check
        if (!SecurityHelper::verifyResourceAccess($user, 'case', $id)) {
            Logger::warning("IDOR Violation: User {$user['email']} tried accessing unauthorized case {$id}");
            AuditService::log([
                'user_id'     => $user['id'],
                'user_name'   => $user['name'],
                'action'      => 'UNAUTHORIZED_CASE_ACCESS_ATTEMPT',
                'module'      => 'Case Management',
                'resource_id' => $id,
                'status'      => 'Blocked',
                'description' => "IDOR Violation: User attempted viewing unauthorized case docket #{$id}"
            ]);
            Response::error(403, "Access Denied: You do not possess clearance to inspect this case docket.");
        }

        // Attach legal hold flag
        $case['underLegalHold'] = SecurityHelper::checkLegalHold('case', $id);

        Response::json(200, $case);
    }

    public static function store(): void {
        $user = AuthMiddleware::handle();
        PermissionMiddleware::handle('case.create');

        $input = Validator::getJsonInput();

        $errors = Validator::validate($input, [
            'title' => 'required|min:3'
        ]);

        if (!empty($errors)) {
            Response::error(422, 'Validation failed', $errors);
        }

        $officerName = $user['name'];
        $cleanInput = SecurityHelper::sanitizeInput($input);
        if (empty($cleanInput['lead_attorney'])) {
            $cleanInput['lead_attorney'] = $officerName;
        }

        $case = CaseModel::create($cleanInput);

        // Record audit trail with hash chain
        AuditService::log([
            'user_id'     => $user['id'],
            'user_name'   => $officerName,
            'action'      => 'CASE_CREATED',
            'module'      => 'Case Management',
            'resource_id' => $case['caseNumber'] . ': ' . $case['title'],
            'description' => "Case registered in court: {$case['court']} with priority: {$case['priority']}"
        ]);

        Response::json(201, $case, "Investigation case '{$case['caseNumber']}' created successfully.");
    }

    public static function update(string $id): void {
        $user = AuthMiddleware::handle();
        PermissionMiddleware::handle('case.update');

        $case = CaseModel::findById($id);
        if (!$case) {
            Response::error(404, "Case '{$id}' not found.");
        }

        // IDOR Check
        if (!SecurityHelper::verifyResourceAccess($user, 'case', $id)) {
            Response::error(403, "Access Denied: You cannot modify case dockets you are not assigned to.");
        }

        $input = Validator::getJsonInput();
        $cleanInput = SecurityHelper::sanitizeInput($input);
        $updatedCase = CaseModel::update($id, $cleanInput);

        AuditService::log([
            'user_id'     => $user['id'],
            'user_name'   => $user['name'],
            'action'      => 'CASE_UPDATED',
            'module'      => 'Case Management',
            'resource_id' => $case['caseNumber'],
            'description' => "Case docket updated. Status: {$updatedCase['status']}"
        ]);

        Response::json(200, $updatedCase, "Case '{$case['caseNumber']}' updated successfully.");
    }

    public static function destroy(string $id): void {
        $user = AuthMiddleware::handle();
        PermissionMiddleware::handle('case.delete');

        $case = CaseModel::findById($id);
        if (!$case) {
            Response::error(404, "Case '{$id}' not found.");
        }

        // IDOR Check
        if (!SecurityHelper::verifyResourceAccess($user, 'case', $id)) {
            Response::error(403, "Access Denied: You do not possess clearance to delete this case.");
        }

        // Legal Hold Protection: Prohibit deletion if active legal hold is attached!
        if (SecurityHelper::checkLegalHold('case', $id)) {
            Logger::warning("Legal Hold Violation: Attempted deletion of locked case {$case['caseNumber']}");
            AuditService::log([
                'user_id'     => $user['id'],
                'user_name'   => $user['name'],
                'action'      => 'LEGAL_HOLD_PRESERVATION_TRIGGERED',
                'module'      => 'Legal Hold Compliance',
                'resource_id' => $case['caseNumber'],
                'status'      => 'Blocked',
                'description' => "Deletion prohibited by active Legal Hold order on case {$case['caseNumber']}."
            ]);
            Response::error(403, "Deletion Prohibited: Case '{$case['caseNumber']}' is currently bound under an active Judicial Legal Hold order. Deletion is prohibited by law.");
        }

        CaseModel::delete($id);

        AuditService::log([
            'user_id'     => $user['id'],
            'user_name'   => $user['name'],
            'action'      => 'CASE_DELETED',
            'module'      => 'Case Management',
            'resource_id' => $case['caseNumber'],
            'description' => "Case docket expunged per authorized records disposition schedule."
        ]);

        Response::json(200, null, "Case '{$case['caseNumber']}' deleted successfully.");
    }

    public static function stats(): void {
        $stats = CaseModel::stats();
        Response::json(200, $stats);
    }
}
