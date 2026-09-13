<?php
// backend/middleware/PermissionMiddleware.php
// Granular Action Permission Enforcement Middleware

require_once __DIR__ . '/AuthMiddleware.php';
require_once __DIR__ . '/../services/PermissionService.php';
require_once __DIR__ . '/../utils/Response.php';
require_once __DIR__ . '/../utils/Logger.php';

class PermissionMiddleware {
    /**
     * Enforce that the user possesses a specific granular permission
     */
    public static function handle(string $permission): array {
        $user = AuthMiddleware::handle();
        $userRole = $user['role'] ?? SecurityConfig::ROLE_VIEWER;

        if (!PermissionService::hasPermission($user['id'], $userRole, $permission)) {
            Logger::warning("Permission check failed: User {$user['email']} lacks '{$permission}' clearance");
            Response::error(403, "Access Denied: You do not possess the required '{$permission}' permission for this operation.");
        }

        return $user;
    }
}
