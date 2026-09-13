<?php
// backend/test_security_suite.php
// Comprehensive Automated Security Verification Suite

require_once __DIR__ . '/config/Environment.php';
require_once __DIR__ . '/config/Security.php';
require_once __DIR__ . '/services/PasswordService.php';
require_once __DIR__ . '/services/JwtService.php';
require_once __DIR__ . '/services/TokenService.php';
require_once __DIR__ . '/services/EncryptionService.php';
require_once __DIR__ . '/services/HashService.php';
require_once __DIR__ . '/services/FileSecurityService.php';
require_once __DIR__ . '/services/AuditService.php';
require_once __DIR__ . '/services/PermissionService.php';
require_once __DIR__ . '/middleware/RateLimitMiddleware.php';
require_once __DIR__ . '/utils/SecurityHelper.php';

echo "\n============================================================\n";
echo "   DOCSECURE SDMS ENTERPRISE SECURITY TEST SUITE\n";
echo "============================================================\n\n";

$passed = 0;
$failed = 0;

function assertTest(string $title, bool $condition, string $extra = ''): void {
    global $passed, $failed;
    if ($condition) {
        $passed++;
        echo "  [PASS] {$title}" . ($extra ? " ({$extra})" : "") . "\n";
    } else {
        $failed++;
        echo "  [FAIL] {$title}" . ($extra ? " ({$extra})" : "") . "\n";
    }
}

// -------------------------------------------------------------
// TEST 1: Password Security & Bcrypt
// -------------------------------------------------------------
echo "1. Testing Password Security & Hashing...\n";
$pwd = 'SecureLegal@2026!';
$hash = PasswordService::hash($pwd);
assertTest('Bcrypt Hash Generation', str_starts_with($hash, '$2y$12$'), 'Cost 12');
assertTest('Password Verify Valid Match', PasswordService::verify($pwd, $hash));
assertTest('Password Verify Rejects Wrong Password', !PasswordService::verify('WrongPassword123!', $hash));

$weakErrors = PasswordService::validateStrength('simple');
assertTest('Password Strength Policy Rejects Weak Password', count($weakErrors) > 0);
$strongErrors = PasswordService::validateStrength('StrongP@ssw0rd2026!');
assertTest('Password Strength Policy Accepts Strong Password', count($strongErrors) === 0);

// -------------------------------------------------------------
// TEST 2: JWT Authentication & Minimal Claims
// -------------------------------------------------------------
echo "\n2. Testing JWT Security & Cryptographic Tokens...\n";
$mockUser = [
    'id'    => 'usr-test-01',
    'email' => 'officer.test@sdms.gov.in',
    'name'  => 'Test Officer',
    'role'  => 'investigator'
];

$jwt = JwtService::generateToken($mockUser, 3600);
$decoded = JwtService::validateToken($jwt);
assertTest('JWT Token Generation & Structure', substr_count($jwt, '.') === 2);
assertTest('JWT Signature Verification', $decoded !== null);
assertTest('JWT Minimal Payload (No Passwords or Keys)', !isset($decoded['password']) && !isset($decoded['encryption_key']));
assertTest('JWT Contains Required Identity', ($decoded['user_id'] ?? '') === 'usr-test-01' && ($decoded['role'] ?? '') === 'investigator');

// Tamper signature test
$tamperedJwt = substr($jwt, 0, -4) . 'xxxx';
assertTest('JWT Rejects Tampered Signature', JwtService::validateToken($tamperedJwt) === null);

// -------------------------------------------------------------
// TEST 3: AES-256-GCM Symmetric Encryption
// -------------------------------------------------------------
echo "\n3. Testing AES-256-GCM Storage Encryption & Decryption...\n";
$sensitiveLegalBrief = "CONFIDENTIAL: Defendant transfer ledger records $4,500,000 to offshore escrow account.";
$encResult = EncryptionService::encrypt($sensitiveLegalBrief);
assertTest('AES-256-GCM Payload Encryption', !empty($encResult['ciphertext']) && !empty($encResult['iv']) && !empty($encResult['tag']));
$decrypted = EncryptionService::decrypt($encResult['ciphertext'], $encResult['iv'], $encResult['tag']);
assertTest('AES-256-GCM Plaintext Restoration', $decrypted === $sensitiveLegalBrief);

// File encryption test
$tmpPlain = __DIR__ . '/storage/documents/test_plain.txt';
$tmpEnc   = __DIR__ . '/storage/encrypted/test_enc.bin';
file_put_contents($tmpPlain, $sensitiveLegalBrief);
$fileEnc = EncryptionService::encryptFile($tmpPlain, $tmpEnc);
assertTest('AES-256-GCM File Disk Encryption', file_exists($tmpEnc) && filesize($tmpEnc) > 0);

$decryptedMemory = EncryptionService::decryptFileToMemory($tmpEnc, $fileEnc['iv'], $fileEnc['tag']);
assertTest('AES-256-GCM On-The-Fly Memory Decryption', $decryptedMemory === $sensitiveLegalBrief);
@unlink($tmpPlain);
@unlink($tmpEnc);

// -------------------------------------------------------------
// TEST 4: File Upload Security Defense
// -------------------------------------------------------------
echo "\n4. Testing File Ingestion Defense & Attack Prevention...\n";
// Double extension test
$maliciousDoubleExt = [
    'name'     => 'report.php.jpg',
    'tmp_name' => '',
    'size'     => 1024,
    'error'    => UPLOAD_ERR_OK
];
$doubleExtCaught = false;
try {
    FileSecurityService::validateUpload($maliciousDoubleExt);
} catch (SecurityException $se) {
    $doubleExtCaught = true;
}
assertTest('Block Double Extension Attack (report.php.jpg)', $doubleExtCaught);

// Path traversal test
$pathTraversalCaught = false;
try {
    FileSecurityService::validateUpload([
        'name'     => '../../../../etc/shadow',
        'tmp_name' => '',
        'size'     => 1024,
        'error'    => UPLOAD_ERR_OK
    ]);
} catch (SecurityException $se) {
    $pathTraversalCaught = true;
}
assertTest('Block Path Traversal Attack (../../)', $pathTraversalCaught);

// Prohibited extension test
$phpUploadCaught = false;
try {
    FileSecurityService::validateUpload([
        'name'     => 'exploit.php',
        'tmp_name' => '',
        'size'     => 1024,
        'error'    => UPLOAD_ERR_OK
    ]);
} catch (SecurityException $se) {
    $phpUploadCaught = true;
}
assertTest('Block Executable Web Shell (.php)', $phpUploadCaught);

// -------------------------------------------------------------
// TEST 5: Tamper-Evident Cryptographic Hash Chain Audit Ledger
// -------------------------------------------------------------
echo "\n5. Testing Cryptographic Audit Hash Chain Integrity...\n";
$chainReport = AuditService::verifyAuditChain();
assertTest('Audit Hash Chain Verification', $chainReport['verified'] === true, "Verified {$chainReport['totalRecords']} records");

// Record a new linked block
$newLog = AuditService::log([
    'user_id'     => 'usr-test-01',
    'user_name'   => 'Test Officer',
    'action'      => 'SECURITY_BENCHMARK_CHECK',
    'module'      => 'Security Center',
    'resource_id' => 'Vault Node Alpha',
    'description' => 'Automated cryptographic benchmark verification.'
]);
assertTest('Audit Block Linked to Previous Hash', !empty($newLog['previousHash']) && !empty($newLog['currentHash']));

$chainReportAfter = AuditService::verifyAuditChain();
assertTest('Audit Chain Integrity Preserved After Append', $chainReportAfter['verified'] === true);

// -------------------------------------------------------------
// TEST 6: RBAC & Permission System
// -------------------------------------------------------------
echo "\n6. Testing RBAC Clearance & Granular Permissions...\n";
assertTest('Super Admin has document.delete clearance', PermissionService::hasPermission('usr-1', 'super_admin', 'document.delete'));
assertTest('Investigator has document.upload clearance', PermissionService::hasPermission('usr-2', 'investigator', 'document.upload'));
assertTest('Viewer does NOT have document.delete clearance', !PermissionService::hasPermission('usr-3', 'viewer', 'document.delete'));
assertTest('Viewer does NOT have user.create clearance', !PermissionService::hasPermission('usr-3', 'viewer', 'user.create'));

// -------------------------------------------------------------
// TEST 7: IDOR / BOLA Protection & Legal Hold
// -------------------------------------------------------------
echo "\n7. Testing IDOR Defense & Legal Hold Preservation...\n";
$adminUser = ['id' => 'usr-admin-01', 'name' => 'Eleanor Vance', 'role' => 'admin'];
$spectatorUser = ['id' => 'usr-stranger', 'name' => 'Stranger', 'role' => 'viewer'];

assertTest('Admin Passes Resource Access Check', SecurityHelper::verifyResourceAccess($adminUser, 'case', 'case-01'));
assertTest('Unauthorized User Denied Resource Access (IDOR Protected)', !SecurityHelper::verifyResourceAccess($spectatorUser, 'case', 'case-9999'));

// Legal Hold Check on Case-01
$isLegalHoldActive = SecurityHelper::checkLegalHold('case', 'case-01');
assertTest('Legal Hold Detection on Protected Docket (Case-01)', $isLegalHoldActive);

// -------------------------------------------------------------
// TEST 8: Rate Limiting & Brute Force Defense
// -------------------------------------------------------------
echo "\n8. Testing Brute Force Login Defense & Lockout...\n";
$targetEmail = 'brute_force_target@sdms.gov.in';
$testIp = '192.168.1.99';

// Reset previous attempts
RateLimitMiddleware::resetLoginAttempts($targetEmail, $testIp);
assertTest('Initial State: Account Not Locked', !RateLimitMiddleware::isLocked($targetEmail, $testIp));

// Simulate 5 failed attempts
for ($i = 0; $i < 5; $i++) {
    RateLimitMiddleware::recordFailedLogin($targetEmail, $testIp);
}

// Check lockout condition
$isLocked = RateLimitMiddleware::isLocked($targetEmail, $testIp);
assertTest('Account/IP Locked After 5 Failed Login Attempts', $isLocked);

// Clean up test attempts
RateLimitMiddleware::resetLoginAttempts($targetEmail, $testIp);
assertTest('Lockout Reset Upon Successful Authentication/Reset', !RateLimitMiddleware::isLocked($targetEmail, $testIp));

echo "\n============================================================\n";
echo "  SUMMARY: {$passed} PASSED, {$failed} FAILED\n";
echo "============================================================\n\n";

if ($failed === 0) {
    echo "🎉 ALL ENTERPRISE SECURITY CONTROLS VERIFIED SUCCESSFULLY!\n\n";
    exit(0);
} else {
    echo "❌ SOME TESTS FAILED. PLEASE REVIEW LOGS.\n\n";
    exit(1);
}
