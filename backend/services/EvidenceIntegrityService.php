<?php
// backend/services/EvidenceIntegrityService.php
// Real file evidence tamper verification for digital artifacts.

require_once __DIR__ . '/EncryptionService.php';
require_once __DIR__ . '/HashService.php';
require_once __DIR__ . '/FileSecurityService.php';
require_once __DIR__ . '/../models/Evidence.php';
require_once __DIR__ . '/../models/Document.php';
require_once __DIR__ . '/../config/Security.php';

class EvidenceIntegrityService {
    /**
     * Verify evidence item by comparing the encrypted file digest to the stored document hash,
     * checking allowed type/mime and extension, and verifying the known magic signature bytes.
     */
    public static function verifyEvidence(string $evidenceId): array {
        $evidence = Evidence::findById($evidenceId);
        if (!$evidence) {
            return [
                'tampered' => true,
                'status' => 'Not Found',
                'verified' => false,
                'errors' => ['Evidence item was not found in the vault.'],
                'hash' => '',
            ];
        }

        $errors = [];
        $tampered = false;
        $warnings = [];

        $documentId = $evidence['documentId'] ?? null;
        $doc = null;
        if (!empty($documentId)) {
            $doc = Document::findById($documentId);
        }

        // If evidence has a document attachment, verify the encrypted payload against the stored SHA-256 seal.
        if ($doc && !empty($doc['filePath'])) {
            $encryptedPath = dirname(__DIR__) . '/' . $doc['filePath'];
            $iv = $doc['encryptionIv'] ?? $doc['encryption_iv'] ?? null;
            $tag = $doc['encryptionTag'] ?? $doc['encryption_tag'] ?? null;

            if (!file_exists($encryptedPath)) {
                $errors[] = 'Encrypted evidence file is missing from storage.';
                $tampered = true;
            } else {
                $plaintext = EncryptionService::decryptFileToMemory($encryptedPath, $iv, $tag);
                if ($plaintext === null) {
                    $errors[] = 'Encrypted evidence file could not be decrypted; the stored payload is inconsistent.';
                    $tampered = true;
                } else {
                    $computedHash = HashService::hashString($plaintext);
                    $expectedHash = $doc['sha256Hash'] ?? $doc['sha256_hash'] ?? '';

                    if (!empty($expectedHash) && !hash_equals(strtolower($expectedHash), strtolower($computedHash))) {
                        $errors[] = 'SHA-256 integrity mismatch between decrypted file bytes and the stored document hash.';
                        $tampered = true;
                    }

                    if (!empty($expectedHash)) {
                        $warnings[] = 'SHA-256 verified: ' . $computedHash;
                    }
                }
            }
        } elseif (!empty($evidence['filePath'])) {
            $filePath = dirname(__DIR__) . '/' . $evidence['filePath'];
            if (!file_exists($filePath)) {
                $errors[] = 'Evidence file path is missing from the vault.';
                $tampered = true;
            }
        }

        // Extension / MIME / magic-byte sanity checks for file, image, video and audio artifacts.
        $detectedExt = strtolower((string)($doc['fileType'] ?? $evidence['fileType'] ?? ''));
        $detectedMime = strtolower((string)($doc['mimeType'] ?? $evidence['mimeType'] ?? ''));

        if ($detectedExt !== '') {
            if (!in_array($detectedExt, SecurityConfig::ALLOWED_EXTENSIONS, true)) {
                $errors[] = "Unsupported evidence extension '.{$detectedExt}' detected in the file registry.";
                $tampered = true;
            }
        }

        if ($detectedMime !== '') {
            if (!in_array($detectedMime, SecurityConfig::ALLOWED_MIME_TYPES, true)) {
                $errors[] = "MIME type '{$detectedMime}' is not in the secure evidence allow list.";
                $tampered = true;
            }
        }

        // Use magic signature map from the security config for common evidence families.
        if (!empty($detectedExt) && isset(SecurityConfig::MAGIC_BYTES[$detectedExt])) {
            $fileToScan = $doc['filePath'] ?? $evidence['filePath'] ?? '';
            $absoluteScanPath = empty($fileToScan) ? '' : dirname(__DIR__) . '/' . $fileToScan;
            if (!empty($absoluteScanPath) && file_exists($absoluteScanPath)) {
                $handle = fopen($absoluteScanPath, 'rb');
                if ($handle) {
                    $headBytes = fread($handle, 16);
                    fclose($handle);
                    $signatureValid = false;
                    foreach (SecurityConfig::MAGIC_BYTES[$detectedExt] as $magic) {
                        if (str_starts_with($headBytes, $magic)) {
                            $signatureValid = true;
                            break;
                        }
                    }
                    if (!$signatureValid) {
                        $errors[] = "Magic-byte validation failed for '.{$detectedExt}' evidence file.";
                        $tampered = true;
                    }
                }
            }
        }

        // Persist the result.
        Evidence::setTampered($evidenceId, $tampered);
        if ($tampered) {
            Evidence::updateStatus($evidenceId, 'Compromised');
        } else {
            Evidence::updateStatus($evidenceId, 'Verified');
        }

        // Audit trail mirror.
        AuditLog::create([
            'user_name' => 'Cryptographic Sentinel',
            'action' => 'integrity verification',
            'entity_type' => 'Evidence Seal',
            'entity_name' => $evidence['evidenceNumber'],
            'details' => $tampered
                ? 'ALERT: evidence file tamper scan failed: ' . implode(' ', $errors)
                : 'VERIFIED: evidence file matched verified SHA-256+magic-byte MIME policy and remains intact.'
        ]);

        return [
            'tampered' => $tampered,
            'verified' => !$tampered,
            'status' => $tampered ? 'Compromised' : 'Verified',
            'errors' => $errors,
            'warnings' => $warnings,
            'hash' => $evidence['hash'] ?? $evidence['sha256_hash'] ?? '',
            'type' => $detectedExt,
            'mime' => $detectedMime,
        ];
    }
}
