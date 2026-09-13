<?php
// backend/utils/SecurityHelper.php
// Enterprise Input Sanitization, Output Escaping, IDOR Protection, and Legal Hold Verification

require_once __DIR__ . '/../config/Database.php';
require_once __DIR__ . '/../config/Security.php';

class SecurityHelper {
    /**
     * Recursively sanitize input data to prevent XSS and null byte injection
     */
    public static function sanitizeInput(mixed $data): mixed {
        if (is_array($data)) {
            $sanitized = [];
            foreach ($data as $k => $v) {
                $cleanKey = self::sanitizeString((string)$k);
                $sanitized[$cleanKey] = self::sanitizeInput($v);
            }
            return $sanitized;
        }

        if (is_string($data)) {
            return self::sanitizeString($data);
        }

        return $data;
    }

    /**
     * Sanitize a single string
     */
    public static function sanitizeString(string $val): string {
        // Strip null bytes
        $val = str_replace(chr(0), '', $val);
        // Trim whitespace
        $val = trim($val);
        // Strip invisible control characters except newlines and tabs
        $val = preg_replace('/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/u', '', $val);
        // Strip dangerous HTML tags
        return strip_tags($val);
    }

    /**
     * Output escaping for safe browser rendering
     */
    public static function escapeOutput(mixed $str): string {
        return htmlspecialchars((string)$str, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
    }

    /**
     * Generate cryptographically secure unique ID
     */
    public static function generateSecureId(string $prefix = ''): string {
        $hex = bin2hex(random_bytes(10));
        return $prefix ? "{$prefix}-{$hex}" : $hex;
    }

    /**
     * IDOR (Insecure Direct Object Reference) / BOLA Protection
     * Ensures the authenticated user has legitimate authorization to access the specific resource.
     */
    public static function verifyResourceAccess(array $user, string $resourceType, string $resourceId): bool {
        $role = $user['role'] ?? SecurityConfig::ROLE_VIEWER;
        $userId = $user['id'] ?? '';
        $userName = $user['name'] ?? '';

        // Role alias resolution
        if (isset(SecurityConfig::ROLE_ALIASES[$role])) {
            $role = SecurityConfig::ROLE_ALIASES[$role];
        }

        // Administrative and audit oversight roles have comprehensive read access
        if (in_array($role, [
            SecurityConfig::ROLE_SUPER_ADMIN, 
            SecurityConfig::ROLE_ADMIN, 
            SecurityConfig::ROLE_AUDITOR, 
            SecurityConfig::ROLE_COMPLIANCE_OFFICER
        ], true)) {
            return true;
        }

        $pdo = Database::getConnection();

        if ($resourceType === 'document') {
            // Check if document exists and get case_id + uploaded_by
            $stmt = $pdo->prepare("SELECT id, case_id, uploaded_by FROM documents WHERE id = :id LIMIT 1");
            $stmt->execute(['id' => $resourceId]);
            $doc = $stmt->fetch();

            if (!$doc) {
                return false;
            }

            // User uploaded the document
            if (strcasecmp($doc['uploaded_by'] ?? '', $userName) === 0 || ($doc['uploaded_by'] ?? '') === $userId) {
                return true;
            }

            // Check explicit document_access grant if table exists
            try {
                $chk = $pdo->prepare("SELECT COUNT(*) FROM document_access WHERE document_id = :docId AND user_id = :userId");
                $chk->execute(['docId' => $resourceId, 'userId' => $userId]);
                if ((int)$chk->fetchColumn() > 0) {
                    return true;
                }
            } catch (Throwable) {
                // table might not be queried yet
            }

            // Check if user is attorney or investigator assigned to the parent case
            if (!empty($doc['case_id'])) {
                return self::verifyResourceAccess($user, 'case', $doc['case_id']);
            }

            return false;
        }

        if ($resourceType === 'case') {
            $stmt = $pdo->prepare("SELECT id, lead_attorney, case_number FROM cases WHERE id = :id OR case_number = :num LIMIT 1");
            $stmt->execute(['id' => $resourceId, 'num' => $resourceId]);
            $case = $stmt->fetch();

            if (!$case) {
                return false;
            }

            // Case lead attorney match
            if (strcasecmp($case['lead_attorney'] ?? '', $userName) === 0 || ($case['lead_attorney'] ?? '') === $userId) {
                return true;
            }

            // Lead investigator & legal officer have organizational clearance for active cases
            if (in_array($role, [
                SecurityConfig::ROLE_LEAD_INVESTIGATOR,
                SecurityConfig::ROLE_LEGAL_OFFICER,
                SecurityConfig::ROLE_INVESTIGATOR,
                SecurityConfig::ROLE_PARALEGAL
            ], true)) {
                return true;
            }

            return false;
        }

        if ($resourceType === 'evidence') {
            $stmt = $pdo->prepare("SELECT id, case_id, collected_by FROM evidence WHERE id = :id OR evidence_number = :num LIMIT 1");
            $stmt->execute(['id' => $resourceId, 'num' => $resourceId]);
            $ev = $stmt->fetch();

            if (!$ev) {
                return false;
            }

            if (strcasecmp($ev['collected_by'] ?? '', $userName) === 0 || ($ev['collected_by'] ?? '') === $userId) {
                return true;
            }

            if (!empty($ev['case_id'])) {
                return self::verifyResourceAccess($user, 'case', $ev['case_id']);
            }

            return in_array($role, [
                SecurityConfig::ROLE_LEAD_INVESTIGATOR,
                SecurityConfig::ROLE_INVESTIGATOR
            ], true);
        }

        return false;
    }

    /**
     * Check if a resource has an active Legal Hold, prohibiting deletion
     */
    public static function checkLegalHold(string $resourceType, string $resourceId): bool {
        $pdo = Database::getConnection();

        try {
            if ($resourceType === 'document') {
                // 1. Direct column check on documents table
                $stmt = $pdo->prepare("SELECT legal_hold, case_id FROM documents WHERE id = :id LIMIT 1");
                $stmt->execute(['id' => $resourceId]);
                $doc = $stmt->fetch();

                if ($doc && !empty($doc['legal_hold'])) {
                    return true;
                }

                // 2. Check legal_hold_documents join table
                $stmt = $pdo->prepare("SELECT COUNT(*) FROM legal_hold_documents WHERE document_id = :id");
                $stmt->execute(['id' => $resourceId]);
                if ((int)$stmt->fetchColumn() > 0) {
                    return true;
                }

                // 3. Check if parent case is on legal hold
                if ($doc && !empty($doc['case_id'])) {
                    return self::checkLegalHold('case', $doc['case_id']);
                }
            }

            if ($resourceType === 'case') {
                $stmt = $pdo->prepare("SELECT COUNT(*) FROM legal_holds WHERE (case_id = :id OR case_number = :num) AND status = 'Active'");
                $stmt->execute(['id' => $resourceId, 'num' => $resourceId]);
                return ((int)$stmt->fetchColumn()) > 0;
            }
        } catch (Throwable) {
            return false;
        }

        return false;
    }
}
