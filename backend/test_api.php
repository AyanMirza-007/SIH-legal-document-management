<?php
// backend/test_api.php
// Automated CLI test suite for DocSecure SDMS PHP Backend

require_once __DIR__ . '/config/Database.php';
require_once __DIR__ . '/models/User.php';
require_once __DIR__ . '/models/CaseModel.php';
require_once __DIR__ . '/models/Document.php';
require_once __DIR__ . '/models/Evidence.php';
require_once __DIR__ . '/models/AuditLog.php';
require_once __DIR__ . '/utils/Crypto.php';

echo "\n=======================================================\n";
echo "   DocSecure SDMS - Backend Integration Test Suite     \n";
echo "=======================================================\n\n";

$passCount = 0;
$failCount = 0;

function assertTest(string $name, bool $condition, ?string $detail = null) {
    global $passCount, $failCount;
    if ($condition) {
        $passCount++;
        echo "  [PASS] {$name}" . ($detail ? " -> {$detail}" : "") . "\n";
    } else {
        $failCount++;
        echo "  [FAIL] {$name}" . ($detail ? " -> {$detail}" : "") . "\n";
    }
}

try {
    // 1. Database Connection Test
    $pdo = Database::getConnection();
    assertTest("Database Connection", $pdo instanceof PDO, "Connected to MySQL via PDO");

    // 2. User & Password Hashing Test
    $testEmail = 'test.examiner.' . time() . '@sdms.gov.in';
    $password = 'SecretPass@2026';
    $hash = password_hash($password, PASSWORD_BCRYPT);
    $user = User::create([
        'name' => 'Dr. A. K. Verma',
        'email' => $testEmail,
        'password_hash' => $hash,
        'role' => 'investigator',
        'badge_number' => 'INV-TEST-99',
        'department' => 'Forensic Technology Wing'
    ]);
    assertTest("User Registration", !empty($user['id']) && $user['email'] === $testEmail, "ID: {$user['id']}");

    // 3. User Authentication Test
    $found = User::findByEmail($testEmail);
    $passValid = password_verify($password, $found['password_hash']);
    assertTest("Password Verification (bcrypt)", $passValid, "Bcrypt verified matching hash");

    // 4. Cryptographic JWT Token Generation & Verification
    $token = Crypto::createToken(['user' => $user]);
    $payload = Crypto::verifyToken($token);
    assertTest("Cryptographic JWT Token", !empty($payload) && $payload['user']['id'] === $user['id'], "Valid HMAC-SHA256 signature");

    // 5. Case Model Queries & Creation
    $allCases = CaseModel::all();
    assertTest("Query Cases", count($allCases) >= 1, "Found " . count($allCases) . " cases");

    $newCase = CaseModel::create([
        'title' => 'Automated Forensic Probe Case',
        'description' => 'Test probe into digital evidence tampering.',
        'court' => 'Cyber Appellate Tribunal',
        'priority' => 'Urgent',
        'status' => 'Active'
    ]);
    assertTest("Create Case", !empty($newCase['id']) && $newCase['priority'] === 'Urgent', "Case No: {$newCase['caseNumber']}");

    // 6. Documents & SHA-256 Forensic Integrity
    $testFilePath = __DIR__ . '/storage/documents/test_file.txt';
    file_put_contents($testFilePath, "FORENSIC INTEGRITY SAMPLE - TIMESTAMP: " . microtime());
    $sha256 = hash_file('sha256', $testFilePath);

    $doc = Document::create([
        'case_id' => $newCase['id'],
        'title' => 'Forensic_Probe_Report.pdf',
        'category' => 'Evidence',
        'file_path' => 'storage/documents/test_file.txt',
        'file_type' => 'PDF',
        'file_size' => filesize($testFilePath),
        'sha256_hash' => $sha256,
        'uploaded_by' => $user['name']
    ]);
    assertTest("Create Document with SHA-256", !empty($doc['id']) && $doc['sha256Hash'] === $sha256, "Hash: " . substr($sha256, 0, 16) . "...");
    @unlink($testFilePath);

    // 7. Evidence & Chain of Custody Transfer
    $allEvidence = Evidence::all();
    assertTest("Query Evidence", count($allEvidence) >= 1, "Found " . count($allEvidence) . " evidence items");

    $targetEvidence = $allEvidence[0];
    $custodyLog = Evidence::addCustodyLog([
        'evidence_id' => $targetEvidence['id'],
        'from_person' => 'Officer A',
        'to_person' => 'Forensic Lab Director',
        'purpose' => 'Automated Integration Verification',
        'location' => 'High Security Cyber Vault'
    ]);
    assertTest("Log Chain of Custody Transfer", !empty($custodyLog['id']), "Transferred to: {$custodyLog['toPerson']}");

    // 8. Audit Trail Verification
    $auditLogs = AuditLog::all();
    assertTest("Query Audit Trail", count($auditLogs) >= 1, "Total logs: " . count($auditLogs));

    $newAudit = AuditLog::create([
        'user_name' => $user['name'],
        'action' => 'verified test suite',
        'entity_type' => 'System',
        'entity_name' => 'DocSecure Test Suite',
        'details' => 'End-to-end PHP unit and integration verification complete.'
    ]);
    assertTest("Record Audit Trail Event", !empty($newAudit['id']), "Logged with SHA-256 seal");

} catch (Exception $e) {
    echo "  [ERROR] Exception caught: " . $e->getMessage() . "\n";
    $failCount++;
}

echo "\n-------------------------------------------------------\n";
echo "Results: {$passCount} PASSED | {$failCount} FAILED\n";
echo "=======================================================\n\n";

if ($failCount > 0) {
    exit(1);
}
