<?php
// backend/config/Security.php
// Centralized Security Policy, RBAC Definitions, and Cryptographic Standards

require_once __DIR__ . '/Environment.php';

class SecurityConfig {
    // 1. Roles Definition
    public const ROLE_SUPER_ADMIN       = 'super_admin';
    public const ROLE_ADMIN             = 'admin';
    public const ROLE_LEAD_INVESTIGATOR = 'lead_investigator';
    public const ROLE_INVESTIGATOR      = 'investigator';
    public const ROLE_LEGAL_OFFICER     = 'legal_officer';
    public const ROLE_PARALEGAL         = 'paralegal';
    public const ROLE_COMPLIANCE_OFFICER= 'compliance_officer';
    public const ROLE_AUDITOR           = 'auditor';
    public const ROLE_VIEWER            = 'viewer';

    public const ALL_ROLES = [
        self::ROLE_SUPER_ADMIN,
        self::ROLE_ADMIN,
        self::ROLE_LEAD_INVESTIGATOR,
        self::ROLE_INVESTIGATOR,
        self::ROLE_LEGAL_OFFICER,
        self::ROLE_PARALEGAL,
        self::ROLE_COMPLIANCE_OFFICER,
        self::ROLE_AUDITOR,
        self::ROLE_VIEWER,
    ];

    // Role aliases for backward compatibility with existing seeds and frontend display titles
    public const ROLE_ALIASES = [
        'senior_lawyer'      => self::ROLE_LEGAL_OFFICER,
        'junior_lawyer'      => self::ROLE_PARALEGAL,
        'officer'            => self::ROLE_INVESTIGATOR,
        'Forensic Examiner'  => self::ROLE_INVESTIGATOR,
        'Managing Partner'   => self::ROLE_ADMIN,
        'Senior Lawyer'      => self::ROLE_LEGAL_OFFICER,
        'Associate Counsel'  => self::ROLE_PARALEGAL,
        'Paralegal'          => self::ROLE_PARALEGAL,
        'investigator'       => self::ROLE_INVESTIGATOR,
        'admin'              => self::ROLE_ADMIN,
        'super_admin'        => self::ROLE_SUPER_ADMIN,
        'legal_officer'      => self::ROLE_LEGAL_OFFICER,
        'lawyer'             => self::ROLE_LEGAL_OFFICER,
        'auditor'            => self::ROLE_AUDITOR,
        'viewer'             => self::ROLE_VIEWER,
    ];

    // 2. Granular Permissions Definition
    public const PERMISSIONS = [
        // User management
        'user.create'       => 'Create official personnel accounts',
        'user.view'         => 'View personnel directory and profiles',
        'user.update'       => 'Modify personnel details and assignments',
        'user.delete'       => 'Deactivate or expunge personnel accounts',
        
        // Document management
        'document.upload'   => 'Upload and cryptographically ingest legal documents',
        'document.view'     => 'View document details and metadata',
        'document.download' => 'Decrypt and download authorized document files',
        'document.update'   => 'Update document metadata and status',
        'document.delete'   => 'Permanently delete documents (guarded by Legal Hold)',
        'document.share'    => 'Share document access with specific users',

        // Case management
        'case.create'       => 'Initiate new legal docket and investigation case',
        'case.view'         => 'View case records and courtroom filings',
        'case.update'       => 'Modify case milestones, statuses, and notes',
        'case.delete'       => 'Expunge case docket (guarded by Legal Hold)',

        // Evidence & Custody
        'evidence.upload'   => 'Register forensic digital and physical evidence',
        'evidence.view'     => 'Inspect evidence details and chain of custody logs',
        'evidence.download' => 'Download an attached evidence file through the evidence vault',
        'evidence.transfer' => 'Execute cryptographic chain of custody transfer',

        // Permission / sharing
        'permission.update' => 'Update the RBAC permission matrix and delegated share policy',

        // Audit Trail
        'audit.view'        => 'Inspect tamper-evident immutable audit logs',
        'audit.export'      => 'Export cryptographic audit trail ledgers',

        // Security Operations
        'security.view'     => 'View security center status and threat telemetry',
        'security.manage'   => 'Configure permissions, trigger integrity verification & legal holds',
    ];

    // Default Role to Permissions Mapping
    public static function getDefaultRolePermissions(): array {
        $allPermissions = array_keys(self::PERMISSIONS);

        return [
            self::ROLE_SUPER_ADMIN => $allPermissions,
            self::ROLE_ADMIN => [
                'user.create', 'user.view', 'user.update', 'user.delete',
                'document.upload', 'document.view', 'document.download', 'document.update', 'document.delete', 'document.share',
                'case.create', 'case.view', 'case.update', 'case.delete',
                'evidence.upload', 'evidence.view', 'evidence.download', 'evidence.transfer',
                'permission.update',
                'audit.view', 'audit.export',
                'security.view', 'security.manage',
            ],
            self::ROLE_LEAD_INVESTIGATOR => [
                'user.view',
                'document.upload', 'document.view', 'document.download', 'document.update',
                'case.create', 'case.view', 'case.update',
                'evidence.upload', 'evidence.view', 'evidence.download', 'evidence.transfer',
                'audit.view',
                'security.view',
            ],
            self::ROLE_INVESTIGATOR => [
                'document.upload', 'document.view', 'document.download',
                'case.create', 'case.view', 'case.update',
                'evidence.upload', 'evidence.view', 'evidence.download', 'evidence.transfer',
                'audit.view',
            ],
            self::ROLE_LEGAL_OFFICER => [
                'document.view', 'document.download', 'document.upload',
                'case.view', 'case.update',
                'evidence.view', 'evidence.download',
                'audit.view',
            ],
            self::ROLE_PARALEGAL => [
                'document.view', 'document.upload',
                'case.view',
                'evidence.view', 'evidence.download',
            ],
            self::ROLE_COMPLIANCE_OFFICER => [
                'document.view',
                'case.view',
                'evidence.view', 'evidence.download',
                'audit.view', 'audit.export',
                'security.view',
            ],
            self::ROLE_AUDITOR => [
                'document.view',
                'case.view',
                'evidence.view', 'evidence.download',
                'audit.view', 'audit.export',
                'security.view',
            ],
            self::ROLE_VIEWER => [
                'document.view',
                'case.view',
                'evidence.view', 'evidence.download',
            ],
        ];
    }

    // 3. Document File Upload Security Rules
    public const ALLOWED_EXTENSIONS = [
        'pdf', 'docx', 'doc', 'txt', 'png', 'jpg', 'jpeg', 'tiff', 'csv', 'xlsx', 'rtf',
        'wav', 'mp3', 'mp4', 'webm', 'mov', 'avi'
    ];

    public const PROHIBITED_EXTENSIONS = [
        'php', 'phtml', 'phar', 'exe', 'sh', 'bat', 'cmd', 'jsp', 'cgi', 'py', 'pl', 
        'vbs', 'js', 'jar', 'htaccess', 'svg', 'com', 'scr', 'msi', 'bin', 'dll'
    ];

    public const ALLOWED_MIME_TYPES = [
        'application/pdf',
        'application/x-pdf',
        'application/msword',
        'application/vnd.ms-office',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'text/plain',
        'image/png',
        'image/jpeg',
        'image/tiff',
        'text/csv',
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'application/rtf',
        'audio/mpeg',
        'audio/wav',
        'video/mp4',
        'video/webm',
        'video/quicktime',
        'video/x-msvideo',
        'application/octet-stream',
    ];

    // Magic Bytes (Signatures) for strict binary inspection
    public const MAGIC_BYTES = [
        'pdf'  => ["%PDF-"],
        'png'  => ["\x89PNG\r\n\x1a\n"],
        'jpg'  => ["\xFF\xD8\xFF"],
        'jpeg' => ["\xFF\xD8\xFF"],
        'docx' => ["PK\x03\x04"], // Zip header
        'xlsx' => ["PK\x03\x04"],
        'wav'  => ["RIFF", "WAVE"],
        'mp3'  => ["ID3", "\xFF\xFB", "\xFF\xF3"],
        'mp4'  => ["\x00\x00\x00\x18ftyp", "\x00\x00\x00\x20ftyp"],
        'mov'  => ["\x00\x00\x00\x20ftyp", "\x00\x00\x00\x18ftyp"],
        'avi'  => ["RIFF", "AVI "],
        'webm' => ["\x1A\x45\xDF\xA3"],
    ];

    // 4. Rate Limiting and Lockout Constants
    public static function getFailedLoginLimit(): int {
        return (int)Environment::get('FAILED_LOGIN_LIMIT', 5);
    }

    public static function getLockoutDurationMinutes(): int {
        return (int)Environment::get('LOCKOUT_DURATION_MINUTES', 15);
    }

    public static function getRateLimitPerMinute(): int {
        return (int)Environment::get('RATE_LIMIT_PER_MINUTE', 120);
    }

    public static function getMaxUploadSize(): int {
        $mb = (int)Environment::get('MAX_UPLOAD_SIZE_MB', 25);
        return $mb * 1024 * 1024;
    }

    // 5. Cryptography Constants
    public const AES_CIPHER = 'aes-256-gcm';
    public const HASH_ALGO  = 'sha256';
    public const JWT_EXPIRY_SECONDS = 86400;         // 24 Hours
    public const REFRESH_TOKEN_EXPIRY_SECONDS = 604800; // 7 Days

    // Single unified Master Key for login across all roles
    public const MASTER_KEY = 'INVESTIGATOR_MASTER_KEY_2026';

    public const MASTER_KEYS_BY_ROLE = [
        self::ROLE_SUPER_ADMIN        => self::MASTER_KEY,
        self::ROLE_ADMIN              => self::MASTER_KEY,
        self::ROLE_INVESTIGATOR       => self::MASTER_KEY,
        self::ROLE_LEAD_INVESTIGATOR  => self::MASTER_KEY,
        self::ROLE_LEGAL_OFFICER      => self::MASTER_KEY,
        self::ROLE_PARALEGAL          => self::MASTER_KEY,
        self::ROLE_COMPLIANCE_OFFICER => self::MASTER_KEY,
        self::ROLE_AUDITOR            => self::MASTER_KEY,
        self::ROLE_VIEWER             => self::MASTER_KEY,
    ];
}
