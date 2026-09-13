<?php
// backend/database/migrate.php
// Pure MySQL Database Migrator & Seeder (Strictly MySQL, Zero SQLite)

require_once __DIR__ . '/../config/Database.php';

echo "=== DocSecure SDMS MySQL Database Migration & Seeder ===\n";

try {
    $pdo = Database::getConnection();
    echo "[✓] Connected to MySQL Server successfully.\n";

    $schemaFile = __DIR__ . '/schema.sql';
    if (!file_exists($schemaFile)) {
        throw new Exception("Single schema file not found at {$schemaFile}");
    }

    echo "[i] Executing single master schema.sql on MySQL (sdms_db)...\n";
    $sql = file_get_contents($schemaFile);
    $pdo->exec($sql);
    echo "[✓] All 23 security tables & seed records initialized in MySQL successfully!\n";

    echo "\n🎉 MYSQL MIGRATION COMPLETED SUCCESSFULLY!\n";
    echo "Active Database: MySQL (sdms_db)\n";
    echo "Default Credentials:\n";
    echo "  - Super Admin: superadmin@sdms.gov.in / password123\n";
    echo "  - Admin:       admin@jurismatrix.com   / password123\n";
    echo "  - Officer:     officer.legal@sdms.gov.in / password123\n";
    echo "  - Lawyer:      lawyer@jurismatrix.com  / password123\n";
    echo "  - Auditor:     auditor@sdms.gov.in     / password123\n";

} catch (Exception $e) {
    echo "\n❌ MIGRATION ERROR: " . $e->getMessage() . "\n";
    exit(1);
}
