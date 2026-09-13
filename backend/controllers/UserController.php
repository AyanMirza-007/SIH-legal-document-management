<?php
// backend/controllers/UserController.php
// Enterprise Personnel & RBAC Management Controller

require_once __DIR__ . '/../models/User.php';
require_once __DIR__ . '/../services/AuditService.php';
require_once __DIR__ . '/../services/PasswordService.php';
require_once __DIR__ . '/../services/PermissionService.php';
require_once __DIR__ . '/../services/TokenService.php';
require_once __DIR__ . '/../middleware/AuthMiddleware.php';
require_once __DIR__ . '/../middleware/RoleMiddleware.php';
require_once __DIR__ . '/../middleware/PermissionMiddleware.php';
require_once __DIR__ . '/../utils/Response.php';
require_once __DIR__ . '/../utils/Validator.php';
require_once __DIR__ . '/../utils/SecurityHelper.php';

class UserController {
    public static function index(): void {
        AuthMiddleware::handle();
        PermissionMiddleware::handle('user.view');

        $users = User::all();
        Response::json(200, $users);
    }

    public static function show(string $id): void {
        AuthMiddleware::handle();
        PermissionMiddleware::handle('user.view');

        $user = User::findById($id);
        if (!$user) {
            Response::error(404, "User '{$id}' not found.");
        }
        Response::json(200, $user);
    }

    public static function store(): void {
        $admin = AuthMiddleware::handle();
        PermissionMiddleware::handle('user.create');

        $input = Validator::getJsonInput();
        $errors = Validator::validate($input, [
            'name'  => 'required|min:3',
            'email' => 'required|email'
        ]);

        if (!empty($errors)) {
            Response::error(422, 'Validation failed', $errors);
        }

        $email = strtolower(trim($input['email']));
        $existing = User::findByEmail($email);
        if ($existing) {
            Response::error(409, "User with email '{$email}' already exists.");
        }

        $rawPassword = $input['password'] ?? 'SDMS@pass2026!';
        $role = $input['role'] ?? SecurityConfig::ROLE_PARALEGAL;

        $user = User::create([
            'name'          => SecurityHelper::sanitizeString($input['name']),
            'email'         => $email,
            'password_hash' => PasswordService::hash($rawPassword),
            'role'          => $role,
            'status'        => 'active',
            'department'    => SecurityHelper::sanitizeString($input['department'] ?? 'General Legal'),
            'phone'         => SecurityHelper::sanitizeString($input['phone'] ?? '+1 (555) 000-0000'),
            'badge_number'  => SecurityHelper::sanitizeString($input['barNumber'] ?? $input['badge_number'] ?? 'BAR-' . rand(10000, 99999)),
            'avatar'        => $input['avatar'] ?? "https://ui-avatars.com/api/?name=" . urlencode($input['name']) . "&background=1e293b&color=93c5fd&bold=true"
        ]);

        AuditService::log([
            'user_id'     => $admin['id'],
            'user_name'   => $admin['name'],
            'action'      => 'USER_CREATED',
            'module'      => 'Personnel Management',
            'resource_id' => $user['email'],
            'description' => "Added {$user['name']} with clearance '{$role}' to official legal team."
        ]);

        Response::json(201, $user, 'Team member added successfully.');
    }

    public static function update(string $id): void {
        $admin = AuthMiddleware::handle();
        PermissionMiddleware::handle('user.update');

        $user = User::findById($id);
        if (!$user) {
            Response::error(404, "User '{$id}' not found.");
        }

        $input = Validator::getJsonInput();
        $cleanInput = SecurityHelper::sanitizeInput($input);
        $updated = User::update($id, $cleanInput);

        AuditService::log([
            'user_id'     => $admin['id'],
            'user_name'   => $admin['name'],
            'action'      => 'USER_UPDATED',
            'module'      => 'Personnel Management',
            'resource_id' => $user['email'],
            'description' => "Updated profile details for {$user['name']}."
        ]);

        Response::json(200, $updated, 'User profile updated successfully.');
    }

    public static function updateRole(string $id): void {
        $admin = RoleMiddleware::handle(['super_admin', 'admin']);
        $input = Validator::getJsonInput();

        if (empty($input['role'])) {
            Response::error(422, 'Role field is required.');
        }

        $user = User::findById($id);
        if (!$user) {
            Response::error(404, "User '{$id}' not found.");
        }

        $newRole = $input['role'];
        User::updateRole($id, $newRole);
        $user['role'] = $newRole;

        AuditService::log([
            'user_id'     => $admin['id'],
            'user_name'   => $admin['name'],
            'action'      => 'ROLE_CHANGED',
            'module'      => 'RBAC Security',
            'resource_id' => $user['email'],
            'description' => "Updated role clearance for {$user['name']} to: {$newRole}"
        ]);

        Response::json(200, $user, "User permissions updated to '{$newRole}'.");
    }

    public static function destroy(string $id): void {
        $admin = RoleMiddleware::handle(['super_admin', 'admin']);
        PermissionMiddleware::handle('user.delete');

        $user = User::findById($id);
        if (!$user) {
            Response::error(404, "User '{$id}' not found.");
        }

        // Prevent self-deletion
        if ($admin['id'] === $id) {
            Response::error(400, 'Security Policy Violation: You cannot delete your own active administrator account.');
        }

        // Revoke all sessions
        TokenService::revokeAllUserTokens($id);
        User::delete($id);

        AuditService::log([
            'user_id'     => $admin['id'],
            'user_name'   => $admin['name'],
            'action'      => 'USER_DELETED',
            'module'      => 'Personnel Management',
            'resource_id' => $user['email'],
            'description' => "Personnel account for {$user['name']} ({$user['email']}) deleted. All sessions revoked."
        ]);

        Response::json(200, ['id' => $id], "User {$user['name']} removed successfully.");
    }

    public static function permissions(): void {
        $matrix = PermissionService::getPermissionMatrix();
        Response::json(200, $matrix);
    }

    public static function updatePermissions(): void {
        AuthMiddleware::handle();
        PermissionMiddleware::handle('permission.update');

        $input = Validator::getJsonInput();
        $matrix = $input['matrix'] ?? $input;

        if (!is_array($matrix)) {
            Response::error(422, 'Permission matrix payload must be an object keyed by role.');
        }

        foreach ($matrix as $role => $permissions) {
            if (!is_array($permissions)) {
                continue;
            }

            if ($role === 'admin' || $role === 'Admin') {
                $roleName = 'admin';
            } elseif ($role === 'investigator' || $role === 'Investigator') {
                $roleName = 'investigator';
            } elseif ($role === 'lawyer' || $role === 'Lawyer' || $role === 'senior_lawyer') {
                $roleName = 'lawyer';
            } elseif ($role === 'officer' || $role === 'Officer') {
                $roleName = 'officer';
            } elseif ($role === 'viewer' || $role === 'Viewer') {
                $roleName = 'viewer';
            } else {
                $roleName = strtolower((string)$role);
            }

            PermissionService::updateRolePermissions($roleName, array_values($permissions));
        }

        AuditService::log([
            'user_id' => 'system',
            'user_name' => 'System Administrator',
            'action' => 'PERMISSIONS_UPDATED',
            'module' => 'RBAC Security',
            'resource_id' => 'permissions',
            'description' => 'Permission matrix and role-sharing policies updated from secure operator interface.'
        ]);

        Response::json(200, PermissionService::getPermissionMatrix(), 'Permission matrix saved successfully.');
    }
}
