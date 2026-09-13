<?php
// backend/config/Auth.php
// Backward-Compatibility Auth Adapter Bridging to AuthMiddleware and RoleMiddleware

require_once __DIR__ . '/../middleware/AuthMiddleware.php';
require_once __DIR__ . '/../middleware/RoleMiddleware.php';
require_once __DIR__ . '/../utils/Response.php';

class Auth {
    public static function getBearerToken(): ?string {
        return AuthMiddleware::getToken();
    }

    public static function user(): ?array {
        return AuthMiddleware::user();
    }

    public static function requireAuth(): array {
        return AuthMiddleware::handle();
    }

    public static function requireRole(array $allowedRoles): array {
        return RoleMiddleware::handle($allowedRoles);
    }
}
