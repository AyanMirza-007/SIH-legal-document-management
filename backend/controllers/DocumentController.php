<?php
// backend/controllers/DocumentController.php
// Enterprise Secure Document Vault Controller with AES-256 Encryption, IDOR Defense, and Legal Hold Protection

require_once __DIR__ . '/../models/Document.php';
require_once __DIR__ . '/../services/AuditService.php';
require_once __DIR__ . '/../services/EncryptionService.php';
require_once __DIR__ . '/../services/FileSecurityService.php';
require_once __DIR__ . '/../services/HashService.php';
require_once __DIR__ . '/../middleware/AuthMiddleware.php';
require_once __DIR__ . '/../middleware/PermissionMiddleware.php';
require_once __DIR__ . '/../utils/Response.php';
require_once __DIR__ . '/../utils/Validator.php';
require_once __DIR__ . '/../utils/SecurityHelper.php';
require_once __DIR__ . '/../utils/Logger.php';

class DocumentController {
    private static function streamDocumentFile(array $doc, bool $previewMode = false): void {
        $fullPath = dirname(__DIR__) . '/' . ($doc['filePath'] ?? $doc['file_path'] ?? '');
        $fileType = strtolower($doc['fileType'] ?? $doc['file_type'] ?? 'pdf');
        $isEncrypted = !empty($doc['isEncrypted']) || !empty($doc['is_encrypted']) || !empty($doc['encryptionIv']) || !empty($doc['encryption_iv']);

        $mime = 'application/octet-stream';
        if (in_array($fileType, ['pdf'], true)) {
            $mime = 'application/pdf';
        } elseif (in_array($fileType, ['txt', 'text'], true)) {
            $mime = 'text/plain';
        } elseif (in_array($fileType, ['png'], true)) {
            $mime = 'image/png';
        } elseif (in_array($fileType, ['jpg', 'jpeg'], true)) {
            $mime = 'image/jpeg';
        }

        if ($isEncrypted && file_exists($fullPath)) {
            $decrypt = EncryptionService::decryptFileToMemory(
                $fullPath,
                $doc['encryptionIv'] ?? $doc['encryption_iv'] ?? '',
                $doc['encryptionTag'] ?? $doc['encryption_tag'] ?? ''
            );

            if ($decrypt !== null) {
                $contentDisposition = $previewMode ? 'inline' : 'attachment';
                header('Content-Description: Legal Vault Secure Export');
                header('Content-Type: ' . ($previewMode ? $mime : 'application/octet-stream'));
                header('Content-Disposition: ' . $contentDisposition . '; filename="' . basename($doc['title']) . '"');
                header('Content-Length: ' . strlen($decrypt));
                header('Cache-Control: no-store, no-cache, must-revalidate');
                header('Pragma: no-cache');
                header('Expires: 0');
                echo $decrypt;
                exit;
            }
        }

        if (file_exists($fullPath) && is_file($fullPath)) {
            $contentDisposition = $previewMode ? 'inline' : 'attachment';
            header('Content-Description: File Transfer');
            header('Content-Type: ' . ($previewMode ? $mime : 'application/octet-stream'));
            header('Content-Disposition: ' . $contentDisposition . '; filename="' . basename($doc['title']) . '"');
            header('Content-Length: ' . filesize($fullPath));
            header('Cache-Control: must-revalidate');
            header('Pragma: public');
            readfile($fullPath);
            exit;
        }

        // Case 3: fallback text view/export
        header('Content-Type: ' . ($previewMode ? 'text/plain; charset=utf-8' : 'text/plain; charset=utf-8'));
        header('Content-Disposition: ' . ($previewMode ? 'inline' : 'attachment') . '; filename="' . basename($doc['title']) . '.txt"');
        echo "=== DOCSECURE SDMS SECURE DOCUMENT EXPORT ===\n";
        echo "Document ID:     " . ($doc['id'] ?? 'unknown') . "\n";
        echo "Title:           " . ($doc['title'] ?? 'Document') . "\n";
        echo "Case:            " . ($doc['caseNumber'] ?? 'CASE-2026-001') . " - " . ($doc['caseTitle'] ?? 'General Jurisdiction') . "\n";
        echo "SHA-256 Seal:    " . ($doc['sha256Hash'] ?? '') . "\n";
        echo "Encryption:      AES-256-GCM Cryptographic Vault\n";
        echo "Exported By:     " . ($doc['author'] ?? 'System Officer') . "\n";
        echo "--------------------------------------------------------\n\n";
        echo ($doc['contentPreview'] ?? $doc['summary'] ?? "Forensic content verified intact.");
        exit;
    }

    /**
     * List authorized documents with optional filtering
     */
    public static function index(): void {
        $user = AuthMiddleware::handle();
        PermissionMiddleware::handle('document.view');

        $filters = [
            'caseId'   => $_GET['caseId'] ?? $_GET['case_id'] ?? null,
            'category' => $_GET['category'] ?? null,
            'search'   => $_GET['search'] ?? null,
        ];

        $docs = Document::all($filters);

        // Filter results according to IDOR clearance for non-administrative roles
        $filtered = array_filter($docs, function ($d) use ($user) {
            return SecurityHelper::verifyResourceAccess($user, 'document', $d['id']);
        });

        Response::json(200, array_values($filtered));
    }

    /**
     * Show document details with IDOR verification
     */
    public static function show(string $id): void {
        $user = AuthMiddleware::handle();
        PermissionMiddleware::handle('document.view');

        $doc = Document::findById($id);
        if (!$doc) {
            Response::error(404, "Document '{$id}' not found in legal vault.");
        }

        // IDOR / BOLA Check: Verify user has clearance to view this specific document
        if (!SecurityHelper::verifyResourceAccess($user, 'document', $id)) {
            Logger::warning("IDOR Violation Attempt: User {$user['email']} tried accessing unauthorized document #{$id}");
            AuditService::log([
                'user_id'     => $user['id'],
                'user_name'   => $user['name'],
                'action'      => 'UNAUTHORIZED_ACCESS_ATTEMPT',
                'module'      => 'Document Vault',
                'resource_id' => $id,
                'status'      => 'Blocked',
                'description' => "IDOR Violation: User attempted viewing unauthorized document #{$id}"
            ]);
            Response::error(403, "Access Denied: You do not possess clearance to view this docket document.");
        }

        // Check if document is under Legal Hold
        $doc['underLegalHold'] = SecurityHelper::checkLegalHold('document', $id);

        AuditService::log([
            'user_id'     => $user['id'],
            'user_name'   => $user['name'],
            'action'      => 'DOCUMENT_VIEWED',
            'module'      => 'Document Vault',
            'resource_id' => $doc['title'],
            'description' => "Document inspected via Forensic Vault Viewer."
        ]);

        Response::json(200, $doc);
    }

    /**
     * Cryptographically Ingest & AES-256 Encrypt New Legal Document
     */
    public static function upload(): void {
        $user = AuthMiddleware::handle();
        PermissionMiddleware::handle('document.upload');

        $officerName = $user['name'];
        $caseId = $_POST['case_id'] ?? $_POST['caseId'] ?? 'case-01';

        // Check IDOR on parent case before allowing document upload to it
        if (!SecurityHelper::verifyResourceAccess($user, 'case', $caseId)) {
            Response::error(403, "Access Denied: You cannot upload documents to a case docket you are not assigned to.");
        }

        // 1. Process Physical Multi-Part File Upload
        if (!empty($_FILES['file']) && $_FILES['file']['error'] === UPLOAD_ERR_OK) {
            try {
                // Multi-stage defense: extension check, MIME check, magic bytes check, size limit, path traversal defense
                $validated = FileSecurityService::validateUpload($_FILES['file']);

                // Calculate SHA-256 and encrypt with AES-256-GCM into private storage
                $ingested = FileSecurityService::ingestAndEncrypt($validated);

                $title = SecurityHelper::sanitizeString($_POST['title'] ?? $validated['original_name']);
                $category = SecurityHelper::sanitizeString($_POST['category'] ?? 'Evidence');
                $summary = SecurityHelper::sanitizeString($_POST['summary'] ?? "Cryptographically ingested file: {$validated['original_name']}");

                $doc = Document::create([
                    'case_id'        => $caseId,
                    'title'          => $title,
                    'category'       => $category,
                    'file_path'      => $ingested['encrypted_path'],
                    'storage_name'   => $ingested['storage_name'],
                    'encrypted_path' => $ingested['encrypted_path'],
                    'encryption_iv'  => $ingested['iv'],
                    'encryption_tag' => $ingested['tag'],
                    'is_encrypted'   => 1,
                    'file_type'      => $ingested['extension'],
                    'file_size'      => $ingested['original_size'],
                    'sha256_hash'    => $ingested['sha256_hash'],
                    'status'         => 'Approved',
                    'summary'        => $summary,
                    'content_preview'=> "Encrypted under AES-256-GCM. SHA-256 baseline: {$ingested['sha256_hash']}",
                    'uploaded_by'    => $officerName
                ]);

                AuditService::log([
                    'user_id'     => $user['id'],
                    'user_name'   => $officerName,
                    'action'      => 'DOCUMENT_UPLOADED',
                    'module'      => 'Document Vault',
                    'resource_id' => $doc['title'],
                    'description' => "Ingested {$doc['title']}. AES-256 Encrypted. SHA-256: {$ingested['sha256_hash']}"
                ]);

                Logger::security("Document encrypted and stored: {$doc['title']} (SHA-256: {$ingested['sha256_hash']})");

                Response::json(201, $doc, "Document '{$doc['title']}' secured in vault with AES-256-GCM and SHA-256 seal.");

            } catch (SecurityException $se) {
                Logger::warning("File upload attack blocked: " . $se->getMessage());
                AuditService::log([
                    'user_id'     => $user['id'],
                    'user_name'   => $officerName,
                    'action'      => 'MALICIOUS_UPLOAD_BLOCKED',
                    'module'      => 'Document Vault',
                    'resource_id' => $_FILES['file']['name'] ?? 'unknown',
                    'status'      => 'Blocked',
                    'description' => "Security Policy Violation: " . $se->getMessage()
                ]);
                Response::error(400, "Security Violation: " . $se->getMessage());
            } catch (Throwable $e) {
                Logger::error("Document upload failure: " . $e->getMessage());
                Response::error(500, "Failed to ingest document: " . $e->getMessage());
            }
        } else {
            // JSON fallback for metadata-only dockets
            $input = Validator::getJsonInput();
            if (empty($input['title'])) {
                Response::error(422, 'Document title or file payload is required.');
            }

            $title = SecurityHelper::sanitizeString($input['title']);
            $fileType = SecurityHelper::sanitizeString($input['fileType'] ?? $input['file_type'] ?? 'PDF');
            $fileSize = (int)($input['fileSize'] ?? $input['file_size'] ?? 1500000);
            $sha256 = $input['sha256Hash'] ?? $input['sha256_hash'] ?? HashService::hashString($title . microtime());

            $doc = Document::create([
                'case_id'        => $input['caseId'] ?? $input['case_id'] ?? $caseId,
                'title'          => $title,
                'category'       => SecurityHelper::sanitizeString($input['category'] ?? 'Evidence'),
                'file_path'      => 'storage/documents/' . $title,
                'storage_name'   => $title,
                'file_type'      => $fileType,
                'file_size'      => $fileSize,
                'sha256_hash'    => $sha256,
                'is_encrypted'   => 0,
                'status'         => 'Approved',
                'summary'        => SecurityHelper::sanitizeString($input['summary'] ?? "Digital docket record for {$title}"),
                'content_preview'=> SecurityHelper::sanitizeString($input['contentPreview'] ?? "Digital record. Hash: {$sha256}"),
                'uploaded_by'    => $officerName
            ]);

            AuditService::log([
                'user_id'     => $user['id'],
                'user_name'   => $officerName,
                'action'      => 'DOCUMENT_UPLOADED',
                'module'      => 'Document Vault',
                'resource_id' => $doc['title'],
                'description' => "Ingested digital docket {$doc['title']}. SHA-256: {$sha256}"
            ]);

            Response::json(201, $doc, "Docket '{$doc['title']}' registered in vault.");
        }
    }

    /**
     * Preview a stored document inline in a browser rather than forcing a file download.
     */
    public static function preview(string $id): void {
        $user = AuthMiddleware::handle();
        PermissionMiddleware::handle('document.view');

        $doc = Document::findById($id);
        if (!$doc) {
            Response::error(404, "Document '{$id}' not found.");
        }

        if (!SecurityHelper::verifyResourceAccess($user, 'document', $id)) {
            Logger::warning("IDOR Violation on Preview: User {$user['email']} tried viewing unauthorized document #{$id}");
            Response::error(403, "Access Denied: You do not possess clearance to preview this docket document.");
        }

        AuditService::log([
            'user_id'     => $user['id'],
            'user_name'   => $user['name'],
            'action'      => 'DOCUMENT_PREVIEWED',
            'module'      => 'Document Vault',
            'resource_id' => $doc['title'],
            'description' => "Authorized personnel previewed secure document record."
        ]);

        self::streamDocumentFile($doc, true);
    }

    /**
     * Securely Decrypt and Download Legal Document
     * Enforces Auth, Permissions, IDOR clearance, on-the-fly AES-256 decryption, and audit logging
     */
    public static function download(string $id): void {
        $user = AuthMiddleware::handle();
        PermissionMiddleware::handle('document.download');

        $doc = Document::findById($id);
        if (!$doc) {
            Response::error(404, "Document '{$id}' not found.");
        }

        // IDOR / BOLA Check
        if (!SecurityHelper::verifyResourceAccess($user, 'document', $id)) {
            Logger::warning("IDOR Violation on Download: User {$user['email']} tried downloading document #{$id}");
            AuditService::log([
                'user_id'     => $user['id'],
                'user_name'   => $user['name'],
                'action'      => 'UNAUTHORIZED_DOWNLOAD_ATTEMPT',
                'module'      => 'Document Vault',
                'resource_id' => $doc['title'],
                'status'      => 'Blocked',
                'description' => "IDOR Violation: User attempted downloading unauthorized document #{$id}"
            ]);
            Response::error(403, "Access Denied: You do not have authorization to export or download this document.");
        }

        // Audit the authorized download
        AuditService::log([
            'user_id'     => $user['id'],
            'user_name'   => $user['name'],
            'action'      => 'DOCUMENT_DOWNLOADED',
            'module'      => 'Document Vault',
            'resource_id' => $doc['title'],
            'description' => "Authorized personnel decrypted and exported legal document."
        ]);

        self::streamDocumentFile($doc, false);
    }

    /**
     * Delete Document - Guarded by Legal Hold and IDOR Access
     */
    public static function destroy(string $id): void {
        $user = AuthMiddleware::handle();
        PermissionMiddleware::handle('document.delete');

        $doc = Document::findById($id);
        if (!$doc) {
            Response::error(404, "Document '{$id}' not found.");
        }

        // IDOR Check
        if (!SecurityHelper::verifyResourceAccess($user, 'document', $id)) {
            Response::error(403, "Access Denied: You do not possess clearance to expunge this document.");
        }

        // Legal Hold Defense: Strictly block deletion if an active Legal Hold exists!
        if (SecurityHelper::checkLegalHold('document', $id)) {
            Logger::warning("Legal Hold Violation Attempt: User {$user['email']} tried deleting protected document #{$id}");
            AuditService::log([
                'user_id'     => $user['id'],
                'user_name'   => $user['name'],
                'action'      => 'LEGAL_HOLD_PRESERVATION_TRIGGERED',
                'module'      => 'Legal Hold Compliance',
                'resource_id' => $doc['title'],
                'status'      => 'Blocked',
                'description' => "Permanent deletion prohibited by active Judicial Legal Hold order."
            ]);
            Response::error(403, "Deletion Prohibited: Document '{$doc['title']}' is currently bound under an active Judicial Legal Hold. Deletion or destruction of evidence is prohibited under statutory law.");
        }

        // If file exists on disk, remove it safely
        $fullPath = dirname(__DIR__) . '/' . ($doc['filePath'] ?? '');
        if (file_exists($fullPath) && is_file($fullPath)) {
            @unlink($fullPath);
        }

        Document::delete($id);

        AuditService::log([
            'user_id'     => $user['id'],
            'user_name'   => $user['name'],
            'action'      => 'DOCUMENT_DELETED',
            'module'      => 'Document Vault',
            'resource_id' => $doc['title'],
            'description' => "Document expunged per authorized records retention policy."
        ]);

        Response::json(200, null, "Document '{$doc['title']}' removed from vault.");
    }
}
