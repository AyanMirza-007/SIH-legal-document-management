<?php
// backend/models/User.php
// 100% Dynamic Database-Backed Legal Personnel User Model

require_once __DIR__ . '/../config/Database.php';

class User {
    public static function findByEmail(string $email): ?array {
        $pdo = Database::getConnection();
        $stmt = $pdo->prepare("SELECT * FROM users WHERE LOWER(email) = LOWER(:email) LIMIT 1");
        $stmt->execute(['email' => $email]);
        $user = $stmt->fetch();
        return $user ?: null;
    }

    public static function findById(string $id): ?array {
        $pdo = Database::getConnection();
        $stmt = $pdo->prepare("SELECT id, name, email, role, badge_number, department, phone, avatar, status, failed_logins, locked_until, last_login_at, created_at, updated_at FROM users WHERE id = :id LIMIT 1");
        $stmt->execute(['id' => $id]);
        $user = $stmt->fetch();
        return $user ?: null;
    }

    public static function create(array $data): array {
        $pdo = Database::getConnection();
        $now = date('Y-m-d H:i:s');
        $id = $data['id'] ?? ('usr-' . bin2hex(random_bytes(6)));

        $stmt = $pdo->prepare("INSERT INTO users (
            id, name, email, password_hash, role, badge_number, department, 
            phone, avatar, status, failed_logins, locked_until, last_login_at, created_at, updated_at
        ) VALUES (
            :id, :name, :email, :password_hash, :role, :badge_number, :department, 
            :phone, :avatar, :status, :failed_logins, :locked_until, :last_login_at, :created_at, :updated_at
        )");

        $stmt->execute([
            'id'            => $id,
            'name'          => $data['name'],
            'email'         => strtolower($data['email']),
            'password_hash' => $data['password_hash'],
            'role'          => $data['role'] ?? 'investigator',
            'badge_number'  => $data['badge_number'] ?? null,
            'department'    => $data['department'] ?? 'General Legal',
            'phone'         => $data['phone'] ?? null,
            'avatar'        => $data['avatar'] ?? 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
            'status'        => $data['status'] ?? 'active',
            'failed_logins' => (int)($data['failed_logins'] ?? 0),
            'locked_until'  => $data['locked_until'] ?? null,
            'last_login_at' => $data['last_login_at'] ?? null,
            'created_at'    => $now,
            'updated_at'    => $now
        ]);

        return self::findById($id);
    }

    public static function all(): array {
        $pdo = Database::getConnection();
        $stmt = $pdo->query("SELECT id, name, email, role, badge_number, department, phone, avatar, status, last_login_at, created_at, updated_at FROM users ORDER BY created_at DESC");
        return $stmt->fetchAll();
    }

    public static function updateRole(string $id, string $role): bool {
        $pdo = Database::getConnection();
        $stmt = $pdo->prepare("UPDATE users SET role = :role, updated_at = :updated_at WHERE id = :id");
        return $stmt->execute([
            'id'         => $id,
            'role'       => $role,
            'updated_at' => date('Y-m-d H:i:s')
        ]);
    }

    public static function update(string $id, array $data): ?array {
        $pdo = Database::getConnection();
        $fields = [];
        $params = ['id' => $id];

        foreach (['name', 'email', 'role', 'badge_number', 'department', 'phone', 'avatar', 'status'] as $col) {
            if (isset($data[$col])) {
                $fields[] = "{$col} = :{$col}";
                $params[$col] = $data[$col];
            }
        }

        if (empty($fields)) {
            return self::findById($id);
        }

        $fields[] = "updated_at = :updated_at";
        $params['updated_at'] = date('Y-m-d H:i:s');

        $sql = "UPDATE users SET " . implode(', ', $fields) . " WHERE id = :id";
        $stmt = $pdo->prepare($sql);
        $stmt->execute($params);

        return self::findById($id);
    }

    public static function delete(string $id): bool {
        $pdo = Database::getConnection();
        $stmt = $pdo->prepare("DELETE FROM users WHERE id = :id");
        return $stmt->execute(['id' => $id]);
    }
}
