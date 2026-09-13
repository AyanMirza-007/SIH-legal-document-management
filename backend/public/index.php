<?php
// backend/public/index.php
// Single Entrypoint REST API Router for DocSecure SDMS with Complete Security Subsystem

require_once __DIR__ . '/../config/Cors.php';
Cors::handle();

require_once __DIR__ . '/../middleware/SecurityMiddleware.php';
SecurityMiddleware::apply();

require_once __DIR__ . '/../middleware/RateLimitMiddleware.php';
RateLimitMiddleware::handle();

require_once __DIR__ . '/../utils/Response.php';
require_once __DIR__ . '/../controllers/AuthController.php';
require_once __DIR__ . '/../controllers/CaseController.php';
require_once __DIR__ . '/../controllers/DocumentController.php';
require_once __DIR__ . '/../controllers/EvidenceController.php';
require_once __DIR__ . '/../controllers/AuditController.php';
require_once __DIR__ . '/../controllers/UserController.php';
require_once __DIR__ . '/../controllers/AnalyticsController.php';
require_once __DIR__ . '/../controllers/CalendarController.php';
require_once __DIR__ . '/../controllers/InvestigationController.php';
require_once __DIR__ . '/../controllers/AiController.php';
require_once __DIR__ . '/../controllers/SecurityController.php';

// Parse URI path
$uri = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);
$method = $_SERVER['REQUEST_METHOD'];

// Normalize path: strip script name or trailing slashes
$scriptName = dirname($_SERVER['SCRIPT_NAME']);
if ($scriptName !== '/' && str_starts_with($uri, $scriptName)) {
    $uri = substr($uri, strlen($scriptName));
}
$uri = rtrim($uri, '/');
if (empty($uri)) {
    $uri = '/';
}

// Global Exception Handler
set_exception_handler(function (Throwable $e) {
    Response::error(500, 'Server Error: ' . $e->getMessage());
});

// Router Matcher
try {
    // 1. Health & Status
    if ($uri === '' || $uri === '/' || $uri === '/api' || $uri === '/api/health') {
        AnalyticsController::health();
    }

    if ($uri === '/api/analytics/dashboard') {
        AnalyticsController::dashboard();
    }

    // 2. Authentication & Session Endpoints
    if ($uri === '/api/auth/register' && $method === 'POST') {
        AuthController::register();
    }

    if ($uri === '/api/auth/login' && $method === 'POST') {
        AuthController::login();
    }

    if ($uri === '/api/auth/refresh' && $method === 'POST') {
        AuthController::refresh();
    }

    if ($uri === '/api/auth/me' && $method === 'GET') {
        AuthController::me();
    }

    if ($uri === '/api/auth/logout' && $method === 'POST') {
        AuthController::logout();
    }

    if ($uri === '/api/auth/change-password' && $method === 'POST') {
        AuthController::changePassword();
    }

    // 3. Case & Docket Endpoints
    if ($uri === '/api/cases') {
        if ($method === 'GET') {
            CaseController::index();
        } elseif ($method === 'POST') {
            CaseController::store();
        }
    }

    if ($uri === '/api/cases/stats' && $method === 'GET') {
        CaseController::stats();
    }

    if (preg_match('#^/api/cases/([^/]+)$#', $uri, $matches)) {
        $caseId = $matches[1];
        if ($method === 'GET') {
            CaseController::show($caseId);
        } elseif ($method === 'PUT') {
            CaseController::update($caseId);
        } elseif ($method === 'DELETE') {
            CaseController::destroy($caseId);
        }
    }

    // 4. Document Management & Encrypted Vault Endpoints
    if ($uri === '/api/documents') {
        if ($method === 'GET') {
            DocumentController::index();
        } elseif ($method === 'POST') {
            DocumentController::upload();
        }
    }

    if ($uri === '/api/documents/upload' && $method === 'POST') {
        DocumentController::upload();
    }

    if (preg_match('#^/api/documents/([^/]+)/preview$#', $uri, $matches)) {
        $docId = $matches[1];
        DocumentController::preview($docId);
    }

    if (preg_match('#^/api/documents/([^/]+)/download$#', $uri, $matches)) {
        $docId = $matches[1];
        DocumentController::download($docId);
    }

    if (preg_match('#^/api/documents/([^/]+)$#', $uri, $matches)) {
        $docId = $matches[1];
        if ($method === 'GET') {
            DocumentController::show($docId);
        } elseif ($method === 'DELETE') {
            DocumentController::destroy($docId);
        }
    }

    // 5. Forensic Evidence & Chain of Custody Endpoints
    if ($uri === '/api/evidence') {
        if ($method === 'GET') {
            EvidenceController::index();
        } elseif ($method === 'POST') {
            EvidenceController::store();
        }
    }

    if (preg_match('#^/api/evidence/([^/]+)/preview$#', $uri, $matches)) {
        $evidenceId = $matches[1];
        if ($method === 'GET') {
            EvidenceController::preview($evidenceId);
        }
    }

    if (preg_match('#^/api/evidence/([^/]+)/download$#', $uri, $matches)) {
        $evidenceId = $matches[1];
        if ($method === 'GET') {
            EvidenceController::download($evidenceId);
        }
    }

    if (preg_match('#^/api/evidence/([^/]+)/custody$#', $uri, $matches)) {
        $evidenceId = $matches[1];
        if ($method === 'POST') {
            EvidenceController::addCustody($evidenceId);
        }
    }

    if (preg_match('#^/api/evidence/([^/]+)/tamper$#', $uri, $matches)) {
        $evidenceId = $matches[1];
        if ($method === 'POST') {
            EvidenceController::verifyTamper($evidenceId);
        }
    }

    if (preg_match('#^/api/evidence/([^/]+)$#', $uri, $matches)) {
        $evidenceId = $matches[1];
        if ($method === 'GET') {
            EvidenceController::show($evidenceId);
        }
    }

    // 6. Audit Trail & Tamper-Evident Ledger Endpoints
    if ($uri === '/api/audit-logs') {
        if ($method === 'GET') {
            AuditController::index();
        } elseif ($method === 'POST') {
            AuditController::store();
        }
    }

    if ($uri === '/api/audit-logs/export' && $method === 'GET') {
        AuditController::export();
    }

    if ($uri === '/api/analytics/security' && $method === 'GET') {
        AnalyticsController::securityStats();
    }

    // 7. Users & RBAC Endpoints
    if ($uri === '/api/users') {
        if ($method === 'GET') {
            UserController::index();
        } elseif ($method === 'POST') {
            UserController::store();
        }
    }

    if (preg_match('#^/api/users/([^/]+)/role$#', $uri, $matches)) {
        $userId = $matches[1];
        if ($method === 'PUT') {
            UserController::updateRole($userId);
        }
    }

    if (preg_match('#^/api/users/([^/]+)$#', $uri, $matches)) {
        $userId = $matches[1];
        if ($method === 'GET') {
            UserController::show($userId);
        } elseif ($method === 'PUT') {
            UserController::update($userId);
        } elseif ($method === 'DELETE') {
            UserController::destroy($userId);
        }
    }

    if ($uri === '/api/permissions' && $method === 'GET') {
        UserController::permissions();
    }

    if ($uri === '/api/permissions' && $method === 'POST') {
        UserController::updatePermissions();
    }

    // 8. Judicial Calendar Deadlines Endpoints
    if ($uri === '/api/calendar') {
        if ($method === 'GET') {
            CalendarController::index();
        } elseif ($method === 'POST') {
            CalendarController::store();
        }
    }

    if (preg_match('#^/api/calendar/([^/]+)$#', $uri, $matches)) {
        $calId = $matches[1];
        if ($method === 'DELETE') {
            CalendarController::destroy($calId);
        }
    }

    // 9. Forensic Investigations Endpoints
    if ($uri === '/api/investigations') {
        if ($method === 'GET') {
            InvestigationController::index();
        } elseif ($method === 'POST') {
            InvestigationController::store();
        }
    }

    if (preg_match('#^/api/investigations/([^/]+)/notes$#', $uri, $matches)) {
        $invId = $matches[1];
        if ($method === 'POST') {
            InvestigationController::addNote($invId);
        }
    }

    if (preg_match('#^/api/investigations/([^/]+)$#', $uri, $matches)) {
        $invId = $matches[1];
        if ($method === 'GET') {
            InvestigationController::show($invId);
        } elseif ($method === 'DELETE') {
            InvestigationController::destroy($invId);
        }
    }

    // 10. AI Legal Assistant Endpoint
    if ($uri === '/api/ai/assistant' && $method === 'POST') {
        AiController::assistant();
    }

    // 11. Security Center, Threat Mitigation, & Cryptographic Verification Endpoints
    if ($uri === '/api/security/status' && $method === 'GET') {
        SecurityController::status();
    }

    if (($uri === '/api/security/incidents' || $uri === '/api/security/events') && $method === 'GET') {
        SecurityController::incidents();
    }

    if ($uri === '/api/security/login-attempts' && $method === 'GET') {
        SecurityController::loginAttempts();
    }

    if ($uri === '/api/security/permissions') {
        if ($method === 'GET') {
            SecurityController::permissions();
        } elseif ($method === 'POST') {
            SecurityController::updatePermissions();
        }
    }

    if (preg_match('#^/api/security/users/([^/]+)/permissions$#', $uri, $matches)) {
        $userId = $matches[1];
        if ($method === 'PUT') {
            UserController::updateRole($userId);
        }
    }

    if ($uri === '/api/security/verify-audit-chain' && ($method === 'POST' || $method === 'GET')) {
        SecurityController::verifyAuditChain();
    }

    if ($uri === '/api/security/simulate-tamper' && $method === 'POST') {
        SecurityController::simulateTamper();
    }

    if ($uri === '/api/security/restore' && $method === 'POST') {
        SecurityController::restoreIntegrity();
    }

    if (preg_match('#^/api/security/verify-document/([^/]+)$#', $uri, $matches)) {
        $docId = $matches[1];
        if ($method === 'POST' || $method === 'GET') {
            SecurityController::verifyDocument($docId);
        }
    }

    if (preg_match('#^/api/security/verify-evidence/([^/]+)$#', $uri, $matches)) {
        $evId = $matches[1];
        if ($method === 'POST' || $method === 'GET') {
            SecurityController::verifyEvidence($evId);
        }
    }

    // 404 Route Not Found
    Response::error(404, "Endpoint '{$method} {$uri}' not found on DocSecure SDMS API.");

} catch (Throwable $e) {
    Response::error(500, 'Internal Server Error: ' . $e->getMessage());
}
