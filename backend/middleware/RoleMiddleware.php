<?php
// backend/middleware/RoleMiddleware.php
// Role-Based Access Control Clearance Enforcement Middleware

require_once __DIR__ . '/AuthMiddleware.php';
require_once __DIR__ . '/../config/Security.php';
require_once __DIR__ . '/../utils/Response.php';
require_once __DIR__ . '/../utils/Logger.php';

class RoleMiddleware {
    /**
     * Enforce that the authenticated user possesses one of the authorized roles
     */
    public static function handle(array $allowedRoles): array {
        $user = AuthMiddleware::handle();
        $userRole = $user['role'] ?? SecurityConfig::ROLE_VIEWER;

        // Resolve aliases
        if (isset(SecurityConfig::ROLE_ALIASES[$userRole])) {
            $userRole = SecurityConfig::ROLE_ALIASES[$userRole];
        }

        // Super Admin bypasses all role-level restrictions
        if ($userRole === SecurityConfig::ROLE_SUPER_ADMIN) {
            return $user;
        }

        // Normalize allowed roles
        $normalizedAllowed = array_map(function ($r) {
            return SecurityConfig::ROLE_ALIASES[$r] ?? $r;
        }, $allowedRoles);

        if (!in_array($userRole, $normalizedAllowed, true)) {
            Logger::warning("Role clearance failure: user {$user['email']} (role: {$userRole}) attempted accessing route requiring: " . implode(', ', $allowedRoles));
            Response::error(403, "Access Denied: Insufficient role clearance. Required clearance: " . implode(' or ', $allowedRoles) . ".");
        }

        return $user;
    }
}
