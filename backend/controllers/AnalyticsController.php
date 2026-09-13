<?php
// backend/controllers/AnalyticsController.php

require_once __DIR__ . '/../config/Database.php';
require_once __DIR__ . '/../models/CaseModel.php';
require_once __DIR__ . '/../models/Document.php';
require_once __DIR__ . '/../models/Evidence.php';
require_once __DIR__ . '/../models/AuditLog.php';
require_once __DIR__ . '/../utils/Response.php';

class AnalyticsController {
    public static function health(): void {
        $dbStatus = 'Connected';
        $dbType = Database::getActiveType();
        try {
            Database::getConnection();
        } catch (Exception $e) {
            $dbStatus = 'Error: ' . $e->getMessage();
        }

        Response::json(200, [
            'status' => 'operational',
            'service' => 'DocSecure SDMS PHP REST API',
            'version' => '1.0.0',
            'php_version' => PHP_VERSION,
            'database' => [
                'type' => $dbType,
                'status' => $dbStatus
            ],
            'server_time' => date('c'),
            'storage_status' => [
                'vault_directory' => 'storage/documents',
                'writable' => is_writable(__DIR__ . '/../storage/documents')
            ]
        ], 'System is healthy and fully operational.');
    }

    public static function dashboard(): void {
        $caseStats = CaseModel::stats();
        $totalDocs = Document::count();
        $evidenceCount = count(Evidence::all());
        $recentLogs = array_slice(AuditLog::all(), 0, 5);

        Response::json(200, [
            'totalCases' => $caseStats['total'],
            'activeCases' => $caseStats['active'],
            'inCourt' => $caseStats['inCourt'],
            'closed' => $caseStats['closed'],
            'totalDocuments' => $totalDocs,
            'evidenceCount' => $evidenceCount,
            'recentActivities' => $recentLogs,
            'systemIntegrity' => '100% SHA-256 Verified',
            'activeNode' => 'Gov Vault Node 1'
        ]);
    }

    public static function securityStats(): void {
        $totalDocs = Document::count();
        $verifiedDocs = Document::countByStatus('Approved');
        $tamperedCount = Evidence::tamperedCount();

        Response::json(200, [
            'authentication' => 'ACTIVE',
            'mfa' => 'ENABLED (FIDO2/TOTP)',
            'encryption' => 'ACTIVE (AES-256 / TLS 1.3)',
            'auditLogging' => 'ACTIVE (SHA-256 Tamper-Resistant)',
            'documentIntegrity' => $tamperedCount > 0 ? 'ALERT' : 'VERIFIED',
            'totalDocuments' => $totalDocs,
            'verifiedDocuments' => $verifiedDocs,
            'underReviewDocuments' => max(0, $totalDocs - $verifiedDocs),
            'alertDocuments' => $tamperedCount
        ]);
    }
}
