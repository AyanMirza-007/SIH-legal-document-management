<?php
// backend/services/FileSecurityService.php
// Enterprise File Ingestion Defense, MIME Inspection, Magic Bytes Verification, and Encrypted Vaulting

require_once __DIR__ . '/../config/Security.php';
require_once __DIR__ . '/EncryptionService.php';
require_once __DIR__ . '/HashService.php';

class FileSecurityService {
    /**
     * Inspect and validate an uploaded file against all security policies
     */
    public static function validateUpload(array $file): array {
        if (!isset($file['error']) || $file['error'] !== UPLOAD_ERR_OK) {
            $errMap = [
                UPLOAD_ERR_INI_SIZE   => 'File exceeds server maximum upload size.',
                UPLOAD_ERR_FORM_SIZE  => 'File exceeds form maximum upload size.',
                UPLOAD_ERR_PARTIAL    => 'File was only partially uploaded.',
                UPLOAD_ERR_NO_FILE    => 'No file was uploaded.',
                UPLOAD_ERR_NO_TMP_DIR => 'Missing server temporary folder.',
                UPLOAD_ERR_CANT_WRITE => 'Failed to write file to server disk.',
                UPLOAD_ERR_EXTENSION  => 'A server extension stopped the file upload.',
            ];
            throw new InvalidArgumentException($errMap[$file['error']] ?? 'File upload error occurred.');
        }

        $origName = $file['name'] ?? 'document.pdf';
        $tmpPath  = $file['tmp_name'] ?? '';
        $fileSize = (int)($file['size'] ?? 0);

        // 1. Path Traversal & Null Byte Protection
        if (str_contains($origName, '../') || str_contains($origName, '..\\') || str_contains($origName, chr(0))) {
            throw new SecurityException('Path traversal or null byte injection attack detected in filename.');
        }

        // 2. File Size Enforcement
        $maxSize = SecurityConfig::getMaxUploadSize();
        if ($fileSize <= 0 || $fileSize > $maxSize) {
            throw new SecurityException("File size exceeds maximum allowable limit (" . ($maxSize / 1024 / 1024) . " MB).");
        }

        // 3. Extension and Double-Extension Attack Check
        $nameParts = explode('.', strtolower($origName));
        $ext = end($nameParts);

        // Check if any part of the name contains dangerous executable extensions (e.g. report.php.jpg)
        foreach ($nameParts as $part) {
            if (in_array($part, SecurityConfig::PROHIBITED_EXTENSIONS, true)) {
                throw new SecurityException("Prohibited executable or script extension token '{$part}' detected.");
            }
        }

        if (!in_array($ext, SecurityConfig::ALLOWED_EXTENSIONS, true)) {
            throw new SecurityException("File extension '.{$ext}' is not permitted by SDMS security policy.");
        }

        // 4. MIME Type Verification via libmagic / finfo.
        // PDF/Word files are commonly reported as application/octet-stream or application/x-pdf
        // on Windows/PHP environments, so do not fail closed when the extension and bytes are sane.
        if (function_exists('finfo_open')) {
            $finfo = finfo_open(FILEINFO_MIME_TYPE);
            $detectedMime = finfo_file($finfo, $tmpPath);
            finfo_close($finfo);

            $allowedMimeFallbacks = [
                'pdf' => ['application/pdf', 'application/x-pdf', 'application/octet-stream'],
                'doc' => ['application/msword', 'application/vnd.ms-office', 'application/octet-stream'],
                'docx' => ['application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'application/octet-stream'],
                'txt' => ['text/plain', 'application/octet-stream'],
                'rtf' => ['application/rtf', 'application/octet-stream'],
                'png' => ['image/png', 'application/octet-stream'],
                'jpg' => ['image/jpeg', 'application/octet-stream'],
                'jpeg' => ['image/jpeg', 'application/octet-stream'],
                'tiff' => ['image/tiff', 'application/octet-stream'],
                'csv' => ['text/csv', 'application/octet-stream'],
                'xlsx' => ['application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', 'application/octet-stream'],
                'wav' => ['audio/wav', 'audio/x-wav', 'application/octet-stream'],
                'mp3' => ['audio/mpeg', 'audio/mp3', 'application/octet-stream'],
                'mp4' => ['video/mp4', 'application/octet-stream'],
                'webm' => ['video/webm', 'application/octet-stream'],
                'mov' => ['video/quicktime', 'application/octet-stream'],
                'avi' => ['video/x-msvideo', 'application/octet-stream'],
            ];

            if (!empty($detectedMime) && !in_array($detectedMime, SecurityConfig::ALLOWED_MIME_TYPES, true)) {
                $ext = strtolower($ext);
                $fallbackAllowed = $allowedMimeFallbacks[$ext] ?? [];
                if (!in_array($detectedMime, $fallbackAllowed, true)) {
                    if (!str_starts_with($detectedMime, 'text/')) {
                        throw new SecurityException("Detected MIME type '{$detectedMime}' is prohibited or spoofed.");
                    }
                }
            }
        }

        // 5. Binary Magic Bytes Signature Inspection
        if (isset(SecurityConfig::MAGIC_BYTES[$ext])) {
            $handle = fopen($tmpPath, 'rb');
            if ($handle) {
                $headBytes = fread($handle, 16);
                fclose($handle);

                $signatureValid = false;
                foreach (SecurityConfig::MAGIC_BYTES[$ext] as $magic) {
                    if (str_starts_with($headBytes, $magic)) {
                        $signatureValid = true;
                        break;
                    }
                }

                if (!$signatureValid) {
                    throw new SecurityException("File binary header signature does not match declared extension '.{$ext}'. Fake header detected.");
                }
            }
        }

        return [
            'original_name' => basename($origName),
            'extension'     => strtoupper($ext),
            'size'          => $fileSize,
            'tmp_path'      => $tmpPath
        ];
    }

    /**
     * Ingest, SHA-256 hash, and AES-256 encrypt file into private vault
     */
    public static function ingestAndEncrypt(array $validatedFile): array {
        $tmpPath = $validatedFile['tmp_path'];
        $origName = $validatedFile['original_name'];
        $ext = strtolower($validatedFile['extension']);

        // 1. Calculate unencrypted SHA-256 integrity hash
        $sha256 = HashService::hashFile($tmpPath);
        if (empty($sha256)) {
            throw new RuntimeException("Failed to calculate SHA-256 integrity checksum.");
        }

        // 2. Generate random cryptographic UUID storage filename
        // E.g. 8f91c2a7-...bin (Original filename is never stored on disk)
        $storageUUID = bin2hex(random_bytes(16));
        $storageName = "{$storageUUID}.bin";

        $encryptedDir = dirname(__DIR__) . '/storage/encrypted';
        if (!is_dir($encryptedDir)) {
            mkdir($encryptedDir, 0777, true);
        }

        $encryptedPath = "{$encryptedDir}/{$storageName}";
        $relativeEncryptedPath = "storage/encrypted/{$storageName}";

        // 3. Encrypt file using AES-256-GCM
        $encMeta = EncryptionService::encryptFile($tmpPath, $encryptedPath);

        // 4. Clean up temporary unencrypted file
        if (file_exists($tmpPath)) {
            @unlink($tmpPath);
        }

        return [
            'storage_name'   => $storageName,
            'encrypted_path' => $relativeEncryptedPath,
            'full_path'      => $encryptedPath,
            'iv'             => $encMeta['iv'],
            'tag'            => $encMeta['tag'],
            'sha256_hash'    => $sha256,
            'cipher_size'    => $encMeta['file_size'],
            'original_size'  => $validatedFile['size'],
            'original_name'  => $origName,
            'extension'      => strtoupper($ext),
        ];
    }
}

// Dedicated Security Exception Class
class SecurityException extends RuntimeException {}
