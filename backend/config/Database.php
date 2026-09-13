<?php
// backend/config/Database.php
// Pure MySQL PDO Connection Manager (Strictly MySQL Only, Zero SQLite)

require_once __DIR__ . '/Environment.php';

class Database {
    private static ?PDO $instance = null;

    public static function getActiveType(): string {
        return 'mysql';
    }

    public static function getConnection(): PDO {
        if (self::$instance === null) {
            Environment::load();

            $host = Environment::get('DB_HOST', '127.0.0.1');
            $port = Environment::get('DB_PORT', '3306');
            $dbname = Environment::get('DB_NAME', 'sdms_db');
            $user = Environment::get('DB_USER', 'root');
            $pass = Environment::get('DB_PASS', '');

            try {
                // 1. Ensure the MySQL database exists
                $rootPdo = new PDO("mysql:host={$host};port={$port}", $user, $pass, [
                    PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
                    PDO::ATTR_TIMEOUT => 5
                ]);
                $rootPdo->exec("CREATE DATABASE IF NOT EXISTS `{$dbname}` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;");

                // 2. Connect to the target MySQL database
                $dsn = "mysql:host={$host};port={$port};dbname={$dbname};charset=utf8mb4";
                self::$instance = new PDO($dsn, $user, $pass, [
                    PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
                    PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
                    PDO::ATTR_EMULATE_PREPARES => false,
                    PDO::ATTR_TIMEOUT => 5
                ]);

                // 3. Auto-initialize tables if empty
                $check = self::$instance->query("SHOW TABLES LIKE 'users'")->fetch();
                if (!$check) {
                    $schemaFile = dirname(__DIR__) . '/database/schema.sql';
                    if (file_exists($schemaFile)) {
                        $sql = file_get_contents($schemaFile);
                        self::$instance->exec($sql);
                    }
                }

            } catch (PDOException $e) {
                if (PHP_SAPI === 'cli' || headers_sent()) {
                    throw $e;
                }

                http_response_code(500);
                if (!headers_sent()) {
                    header('Content-Type: application/json');
                }
                echo json_encode([
                    'success' => false,
                    'status' => 500,
                    'message' => 'MySQL Database Connection Failed: ' . $e->getMessage(),
                    'hint' => 'Please ensure XAMPP MySQL is started on port ' . $port
                ]);
                exit;
            }
        }

        return self::$instance;
    }
}
