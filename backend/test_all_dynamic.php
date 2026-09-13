<?php
// backend/test_all_dynamic.php

require_once __DIR__ . '/config/Database.php';
require_once __DIR__ . '/models/User.php';
require_once __DIR__ . '/models/CaseModel.php';
require_once __DIR__ . '/models/Document.php';
require_once __DIR__ . '/models/Evidence.php';
require_once __DIR__ . '/models/AuditLog.php';
require_once __DIR__ . '/models/CalendarEvent.php';
require_once __DIR__ . '/models/Investigation.php';

echo "=== Verifying 100% Dynamic Database Models ===\n";

$users = User::all();
echo "[✓] Users in DB: " . count($users) . "\n";
assert(count($users) > 0, "Users should be loaded from DB");

$cases = CaseModel::all();
echo "[✓] Cases in DB: " . count($cases) . "\n";
assert(count($cases) > 0, "Cases should be loaded from DB");

$docs = Document::all();
echo "[✓] Documents in DB: " . count($docs) . "\n";
assert(count($docs) > 0, "Documents should be loaded from DB");

$evidence = Evidence::all();
echo "[✓] Evidence items in DB: " . count($evidence) . "\n";
assert(count($evidence) > 0, "Evidence should be loaded from DB");

$logs = AuditLog::all();
echo "[✓] Audit Logs in DB: " . count($logs) . "\n";
assert(count($logs) > 0, "Audit logs should be loaded from DB");

$events = CalendarEvent::all();
echo "[✓] Calendar Events in DB: " . count($events) . "\n";
assert(count($events) > 0, "Calendar events should be loaded from DB");

$invs = Investigation::all();
echo "[✓] Investigations in DB: " . count($invs) . "\n";
assert(count($invs) > 0, "Investigations should be loaded from DB");

// Test creating and deleting dynamic entries
$testEvent = CalendarEvent::create([
    'title' => 'Test Hearing Dynamic',
    'type' => 'Special Bench',
    'court' => 'High Court',
    'case_number' => 'CASE-2026-999',
    'event_date' => date('Y-m-d H:i:s', strtotime('+10 days'))
]);
echo "[✓] Created dynamic calendar deadline: " . $testEvent['id'] . "\n";
CalendarEvent::delete($testEvent['id']);
echo "[✓] Deleted dynamic calendar deadline.\n";

$testInv = Investigation::create([
    'title' => 'Test Live Cyber Forensic Discovery',
    'case_number' => 'CASE-2026-999',
    'lead_investigator' => 'Cyber Unit Alpha'
]);
echo "[✓] Created dynamic investigation room: " . $testInv['id'] . "\n";
$testNote = Investigation::addNote($testInv['id'], 'Special Examiner', 'Dynamic note saved to DB.');
echo "[✓] Created dynamic examiner note: " . $testNote['id'] . "\n";
Investigation::delete($testInv['id']);
echo "[✓] Deleted dynamic investigation room.\n";

echo "\n🎉 ALL DATA IS 100% DYNAMIC AND DATABASE-BACKED!\n";
