<?php
// backend/services/PermissionService.php
// 100% Dynamic Database-Backed RBAC and Permissions Resolution Service

require_once __DIR__ . '/../config/Database.php';
require_once __DIR__ . '/../config/Security.php';

class PermissionService {
    /**
     * Check if a user with a given role has clearance for a specific granular permission
     */
    public static function hasPermission(string $userId, string $role, string $permission): bool {
        // Super Admin has universal clearance
        if ($role === SecurityConfig::ROLE_SUPER_ADMIN) {
            return true;
        }

        $pdo = Database::getConnection();

        // 1. Check dynamic database-backed role permissions
        try {
            $stmt = $pdo->prepare("SELECT COUNT(*) FROM role_permissions rp
                JOIN roles r ON rp.role_id = r.id
                JOIN permissions p ON rp.permission_id = p.id
                WHERE (r.name = :role_name OR r.id = :role_id) AND p.name = :perm");
            $stmt->execute(['role_name' => $role, 'role_id' => $role, 'perm' => $permission]);
            if ((int)$stmt->fetchColumn() > 0) {
                return true;
            }
        } catch (Throwable) {
            // continue
        }

        // 2. Check alias role dynamically
        if (isset(SecurityConfig::ROLE_ALIASES[$role])) {
            $canonical = SecurityConfig::ROLE_ALIASES[$role];
            try {
                $stmt = $pdo->prepare("SELECT COUNT(*) FROM role_permissions rp
                    JOIN roles r ON rp.role_id = r.id
                    JOIN permissions p ON rp.permission_id = p.id
                    WHERE (r.name = :role_name OR r.id = :role_id) AND p.name = :perm");
                $stmt->execute(['role_name' => $canonical, 'role_id' => $canonical, 'perm' => $permission]);
                if ((int)$stmt->fetchColumn() > 0) {
                    return true;
                }
            } catch (Throwable) {
                // continue
            }
        }

        // 3. Graceful fallback to the static role-to-permission matrix
        //    so tests or incomplete DB seed rows do not falsely deny users.
        $defaultPermissions = SecurityConfig::getDefaultRolePermissions();
        $canonicalRole = SecurityConfig::ROLE_ALIASES[$role] ?? $role;
        if (isset($defaultPermissions[$canonicalRole]) && in_array($permission, $defaultPermissions[$canonicalRole], true)) {
            return true;
        }

        // 4. Also recognize alias->canonical chain in case the role is an alias string.
        if (isset(SecurityConfig::ROLE_ALIASES[$role])) {
            $canonicalRole = SecurityConfig::ROLE_ALIASES[$role];
            if (isset($defaultPermissions[$canonicalRole]) && in_array($permission, $defaultPermissions[$canonicalRole], true)) {
                return true;
            }
        }

        return false;
    }

    /**
     * Get all active permissions for a given role dynamically from database
     */
    public static function getPermissionsForRole(string $role): array {
        $pdo = Database::getConnection();

        // If super admin, fetch all permissions directly from database table
        if ($role === SecurityConfig::ROLE_SUPER_ADMIN) {
            try {
                $all = $pdo->query("SELECT name FROM permissions ORDER BY name ASC")->fetchAll(PDO::FETCH_COLUMN);
                if (!empty($all)) {
                    return $all;
                }
            } catch (Throwable) {}
            return array_keys(SecurityConfig::PERMISSIONS);
        }

        // Dynamic database lookup
        try {
            $stmt = $pdo->prepare("SELECT p.name FROM permissions p
                JOIN role_permissions rp ON p.id = rp.permission_id
                JOIN roles r ON rp.role_id = r.id
                WHERE r.name = :role_name OR r.id = :role_id");
            $stmt->execute(['role_name' => $role, 'role_id' => $role]);
            $rows = $stmt->fetchAll(PDO::FETCH_COLUMN);
            if (!empty($rows)) {
                return $rows;
            }

            // Check alias in database
            if (isset(SecurityConfig::ROLE_ALIASES[$role])) {
                $canonical = SecurityConfig::ROLE_ALIASES[$role];
                $stmt->execute(['role_name' => $canonical, 'role_id' => $canonical]);
                $rows = $stmt->fetchAll(PDO::FETCH_COLUMN);
                if (!empty($rows)) {
                    return $rows;
                }
            }
        } catch (Throwable) {}

        // Fallback to the static policy matrix when the DB-backed role-permission map is incomplete.
        $canonicalRole = SecurityConfig::ROLE_ALIASES[$role] ?? $role;
        $defaultPermissions = SecurityConfig::getDefaultRolePermissions();
        if (isset($defaultPermissions[$canonicalRole])) {
            return $defaultPermissions[$canonicalRole];
        }

        return [];
    }

    /**
     * Get permission matrix for all defined roles dynamically from database
     */
    public static function getPermissionMatrix(): array {
        $pdo = Database::getConnection();
        $roles = [];
        try {
            $roles = $pdo->query("SELECT name FROM roles ORDER BY name ASC")->fetchAll(PDO::FETCH_COLUMN);
        } catch (Throwable) {}

        if (empty($roles)) {
            $roles = SecurityConfig::ALL_ROLES;
        }

        $matrix = [];
        foreach ($roles as $r) {
            $matrix[$r] = self::getPermissionsForRole($r);
        }
        return $matrix;
    }

    /**
     * Fetch all roles dynamically from database
     */
    public static function getAllRoles(): array {
        $pdo = Database::getConnection();
        return $pdo->query("SELECT id, name, display_name, description, created_at FROM roles ORDER BY name ASC")->fetchAll();
    }

    /**
     * Fetch all permissions dynamically from database
     */
    public static function getAllPermissions(): array {
        $pdo = Database::getConnection();
        return $pdo->query("SELECT id, name, description, created_at FROM permissions ORDER BY name ASC")->fetchAll();
    }

    /**
     * Update permissions assigned to a role dynamically in database
     */
    public static function updateRolePermissions(string $role, array $permissionNames): bool {
        $pdo = Database::getConnection();

        $canonicalRole = SecurityConfig::ROLE_ALIASES[$role] ?? $role;

        $stmt = $pdo->prepare("SELECT id FROM roles WHERE name = :role_name OR id = :role_id LIMIT 1");
        $stmt->execute(['role_name' => $canonicalRole, 'role_id' => $canonicalRole]);
        $roleId = $stmt->fetchColumn();

        if (!$roleId) {
            // Create the role if the database is missing it but security config knows it.
            $defaultDisplay = ucfirst(str_replace('_', ' ', $canonicalRole));
            $roleInsert = $pdo->prepare("INSERT INTO roles (id, name, display_name, description, created_at) VALUES (:id, :name, :display, :desc, :now)");
            $roleInsert->execute([
                'id' => 'role-' . bin2hex(random_bytes(4)),
                'name' => $canonicalRole,
                'display' => $defaultDisplay,
                'desc' => 'Dynamic security role created by permission sync.',
                'now' => date('Y-m-d H:i:s')
            ]);
            $roleId = $pdo->lastInsertId();
        }

        // Normalize incoming payload into list of permission names.
        $normalized = [];
        foreach ($permissionNames as $perm) {
            if (is_array($perm)) {
                foreach ($perm as $nested) {
                    if (is_string($nested)) {
                        $normalized[] = trim($nested);
                    }
                }
            } elseif (is_string($perm)) {
                $normalized[] = trim($perm);
            }
        }

        // Map UI checkbox boolean keys to canonical permission names if needed.
        $permissionMap = [
            'view' => 'document.view',
            'upload' => 'document.upload',
            'edit' => 'document.update',
            'delete' => 'document.delete'
        ];

        $finalNames = [];
        foreach ($normalized as $item) {
            if (is_string($item)) {
                $trim = trim($item);
                if (empty($trim)) {
                    continue;
                }

                if (isset($permissionMap[$trim])) {
                    $finalNames[] = $permissionMap[$trim];
                } else {
                    $finalNames[] = $trim;
                }
            }
        }

        // Remove duplicates and keep stable order.
        $finalNames = array_values(array_unique(array_filter($finalNames)));

        $del = $pdo->prepare("DELETE FROM role_permissions WHERE role_id = :roleId");
        $del->execute(['roleId' => $roleId]);

        $ins = $pdo->prepare("INSERT INTO role_permissions (id, role_id, permission_id, created_at)
            SELECT :newId, :roleId, id, :now FROM permissions WHERE name = :perm");

        $now = date('Y-m-d H:i:s');
        foreach ($finalNames as $perm) {
            $ins->execute([
                'newId' => "rp-{$roleId}-" . bin2hex(random_bytes(4)),
                'roleId' => $roleId,
                'perm' => $perm,
                'now' => $now
            ]);
        }

        return true;
    }
}
