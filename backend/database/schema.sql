-- ====================================================================
-- DocSecure SDMS (LexiFlow) - Complete Single Master Database Schema
-- Database: MySQL (Compatible with phpMyAdmin, XAMPP, and MySQL 5.7 / 8.0+)
-- Contains: Complete Database Creation + 23 Security Tables + Seed Records
-- ====================================================================

SET FOREIGN_KEY_CHECKS = 0;
SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";

CREATE DATABASE IF NOT EXISTS `sdms_db` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE `sdms_db`;

-- --------------------------------------------------------------------
-- 1. USERS TABLE
-- --------------------------------------------------------------------
DROP TABLE IF EXISTS `users`;
CREATE TABLE `users` (
  `id` varchar(64) NOT NULL,
  `name` varchar(255) NOT NULL,
  `email` varchar(255) NOT NULL,
  `password_hash` varchar(255) NOT NULL,
  `role` varchar(50) NOT NULL DEFAULT 'viewer',
  `badge_number` varchar(100) DEFAULT NULL,
  `department` varchar(150) DEFAULT NULL,
  `phone` varchar(50) DEFAULT NULL,
  `avatar` varchar(255) DEFAULT NULL,
  `status` varchar(20) NOT NULL DEFAULT 'active',
  `failed_logins` int DEFAULT 0,
  `locked_until` datetime DEFAULT NULL,
  `last_login_at` datetime DEFAULT NULL,
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `idx_users_email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------------------
-- 2. RBAC: ROLES, PERMISSIONS, ROLE_PERMISSIONS, USER_ROLES
-- --------------------------------------------------------------------
DROP TABLE IF EXISTS `roles`;
CREATE TABLE `roles` (
  `id` varchar(64) NOT NULL,
  `name` varchar(50) NOT NULL,
  `display_name` varchar(100) NOT NULL,
  `description` text,
  `created_at` datetime NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `idx_roles_name` (`name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

DROP TABLE IF EXISTS `permissions`;
CREATE TABLE `permissions` (
  `id` varchar(64) NOT NULL,
  `name` varchar(100) NOT NULL,
  `description` text,
  `created_at` datetime NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `idx_permissions_name` (`name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

DROP TABLE IF EXISTS `role_permissions`;
CREATE TABLE `role_permissions` (
  `id` varchar(64) NOT NULL,
  `role_id` varchar(64) NOT NULL,
  `permission_id` varchar(64) NOT NULL,
  `created_at` datetime NOT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_rp_role` (`role_id`),
  KEY `idx_rp_permission` (`permission_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

DROP TABLE IF EXISTS `user_roles`;
CREATE TABLE `user_roles` (
  `id` varchar(64) NOT NULL,
  `user_id` varchar(64) NOT NULL,
  `role_id` varchar(64) NOT NULL,
  `assigned_at` datetime NOT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_ur_user` (`user_id`),
  KEY `idx_ur_role` (`role_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------------------
-- 3. AUTHENTICATION SECURITY TABLES
-- --------------------------------------------------------------------
DROP TABLE IF EXISTS `refresh_tokens`;
CREATE TABLE `refresh_tokens` (
  `id` varchar(64) NOT NULL,
  `user_id` varchar(64) NOT NULL,
  `token_hash` varchar(64) NOT NULL,
  `expires_at` datetime NOT NULL,
  `revoked` int DEFAULT 0,
  `created_at` datetime NOT NULL,
  `updated_at` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `idx_rt_hash` (`token_hash`),
  KEY `idx_rt_user` (`user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

DROP TABLE IF EXISTS `login_attempts`;
CREATE TABLE `login_attempts` (
  `id` varchar(64) NOT NULL,
  `ip_address` varchar(45) NOT NULL,
  `identifier` varchar(255) NOT NULL,
  `attempt_type` varchar(50) DEFAULT 'login',
  `success` int DEFAULT 0,
  `attempt_time` datetime NOT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_la_ident` (`identifier`),
  KEY `idx_la_ip` (`ip_address`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

DROP TABLE IF EXISTS `password_resets`;
CREATE TABLE `password_resets` (
  `id` varchar(64) NOT NULL,
  `email` varchar(255) NOT NULL,
  `token_hash` varchar(64) NOT NULL,
  `expires_at` datetime NOT NULL,
  `created_at` datetime NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `idx_pr_hash` (`token_hash`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

DROP TABLE IF EXISTS `email_verifications`;
CREATE TABLE `email_verifications` (
  `id` varchar(64) NOT NULL,
  `user_id` varchar(64) NOT NULL,
  `token_hash` varchar(64) NOT NULL,
  `verified` int DEFAULT 0,
  `created_at` datetime NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------------------
-- 4. CASES & DOCKET TABLES
-- --------------------------------------------------------------------
DROP TABLE IF EXISTS `cases`;
CREATE TABLE `cases` (
  `id` varchar(64) NOT NULL,
  `case_number` varchar(100) NOT NULL,
  `title` varchar(255) NOT NULL,
  `description` text,
  `court` varchar(255) DEFAULT NULL,
  `judge` varchar(255) DEFAULT NULL,
  `client_name` varchar(255) DEFAULT NULL,
  `lead_attorney` varchar(255) DEFAULT NULL,
  `status` varchar(50) NOT NULL DEFAULT 'Active',
  `priority` varchar(50) NOT NULL DEFAULT 'Medium',
  `filing_date` date DEFAULT NULL,
  `next_hearing` date DEFAULT NULL,
  `documents_count` int DEFAULT 0,
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `idx_cases_number` (`case_number`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------------------
-- 5. DOCUMENTS & ENCRYPTED VAULT TABLES
-- --------------------------------------------------------------------
DROP TABLE IF EXISTS `documents`;
CREATE TABLE `documents` (
  `id` varchar(64) NOT NULL,
  `case_id` varchar(64) DEFAULT NULL,
  `title` varchar(255) NOT NULL,
  `category` varchar(100) NOT NULL,
  `file_path` varchar(500) DEFAULT NULL,
  `storage_name` varchar(255) DEFAULT NULL,
  `encrypted_path` varchar(500) DEFAULT NULL,
  `encryption_iv` varchar(64) DEFAULT NULL,
  `encryption_tag` varchar(64) DEFAULT NULL,
  `is_encrypted` int DEFAULT 1,
  `file_type` varchar(50) DEFAULT NULL,
  `file_size` int DEFAULT 0,
  `sha256_hash` varchar(64) DEFAULT NULL,
  `legal_hold` int DEFAULT 0,
  `status` varchar(50) DEFAULT 'Approved',
  `summary` text,
  `content_preview` text,
  `uploaded_by` varchar(255) DEFAULT NULL,
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_docs_case` (`case_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

DROP TABLE IF EXISTS `document_versions`;
CREATE TABLE `document_versions` (
  `id` varchar(64) NOT NULL,
  `document_id` varchar(64) NOT NULL,
  `version_number` int NOT NULL,
  `storage_name` varchar(255) NOT NULL,
  `sha256_hash` varchar(64) NOT NULL,
  `file_size` int DEFAULT 0,
  `uploaded_by` varchar(255) DEFAULT NULL,
  `change_summary` text,
  `created_at` datetime NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

DROP TABLE IF EXISTS `document_access`;
CREATE TABLE `document_access` (
  `id` varchar(64) NOT NULL,
  `document_id` varchar(64) NOT NULL,
  `user_id` varchar(64) NOT NULL,
  `permission_level` varchar(50) DEFAULT 'read',
  `granted_by` varchar(64) DEFAULT NULL,
  `created_at` datetime NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

DROP TABLE IF EXISTS `case_documents`;
CREATE TABLE `case_documents` (
  `id` varchar(64) NOT NULL,
  `case_id` varchar(64) NOT NULL,
  `document_id` varchar(64) NOT NULL,
  `linked_at` datetime NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------------------
-- 6. FORENSIC EVIDENCE & CHAIN OF CUSTODY TABLES
-- --------------------------------------------------------------------
DROP TABLE IF EXISTS `evidence`;
CREATE TABLE `evidence` (
  `id` varchar(64) NOT NULL,
  `evidence_number` varchar(100) NOT NULL,
  `case_id` varchar(64) DEFAULT NULL,
  `name` varchar(255) NOT NULL,
  `type` varchar(100) NOT NULL,
  `collected_by` varchar(255) DEFAULT NULL,
  `collected_date` datetime DEFAULT NULL,
  `sha256_hash` varchar(64) DEFAULT NULL,
  `current_location` varchar(255) DEFAULT NULL,
  `status` varchar(50) DEFAULT 'Verified',
  `file_size` varchar(50) DEFAULT NULL,
  `notes` text,
  `is_tampered` int DEFAULT 0,
  `document_id` varchar(64) DEFAULT NULL,
  `file_path` varchar(500) DEFAULT NULL,
  `file_type` varchar(50) DEFAULT NULL,
  `mime_type` varchar(100) DEFAULT NULL,
  `created_at` datetime NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `idx_evidence_number` (`evidence_number`),
  KEY `idx_evidence_document` (`document_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

DROP TABLE IF EXISTS `custody_logs`;
CREATE TABLE `custody_logs` (
  `id` varchar(64) NOT NULL,
  `evidence_id` varchar(64) NOT NULL,
  `from_person` varchar(255) NOT NULL,
  `to_person` varchar(255) NOT NULL,
  `transfer_date` datetime NOT NULL,
  `purpose` varchar(255) NOT NULL,
  `location` varchar(255) NOT NULL,
  `signature` varchar(255) DEFAULT NULL,
  `previous_hash` varchar(64) DEFAULT NULL,
  `current_hash` varchar(64) DEFAULT NULL,
  `created_at` datetime NOT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_cl_evidence` (`evidence_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

DROP TABLE IF EXISTS `custody_transfers`;
CREATE TABLE `custody_transfers` (
  `id` varchar(64) NOT NULL,
  `evidence_id` varchar(64) NOT NULL,
  `sender_id` varchar(64) NOT NULL,
  `receiver_id` varchar(64) NOT NULL,
  `transfer_date` datetime NOT NULL,
  `reason` text NOT NULL,
  `location` varchar(255) NOT NULL,
  `previous_hash` varchar(64) DEFAULT NULL,
  `current_hash` varchar(64) DEFAULT NULL,
  `created_at` datetime NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------------------
-- 7. TAMPER-EVIDENT CRYPTOGRAPHIC AUDIT LEDGER
-- --------------------------------------------------------------------
DROP TABLE IF EXISTS `audit_logs`;
CREATE TABLE `audit_logs` (
  `id` varchar(64) NOT NULL,
  `user_id` varchar(64) DEFAULT NULL,
  `user_name` varchar(255) NOT NULL,
  `action` varchar(100) NOT NULL,
  `module` varchar(100) DEFAULT 'General',
  `entity_type` varchar(100) DEFAULT NULL,
  `resource_id` varchar(255) DEFAULT NULL,
  `entity_name` varchar(255) DEFAULT NULL,
  `ip_address` varchar(45) DEFAULT '127.0.0.1',
  `user_agent` varchar(255) DEFAULT 'DocSecure SDMS Client',
  `details` text,
  `previous_hash` varchar(64) DEFAULT NULL,
  `current_hash` varchar(64) DEFAULT NULL,
  `sha256_seal` varchar(64) DEFAULT NULL,
  `status` varchar(50) DEFAULT 'Success',
  `created_at` datetime NOT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_audit_time` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------------------
-- 8. SECURITY INCIDENT & NOTIFICATION TABLES
-- --------------------------------------------------------------------
DROP TABLE IF EXISTS `security_events`;
CREATE TABLE `security_events` (
  `id` varchar(64) NOT NULL,
  `event_type` varchar(100) NOT NULL,
  `severity` varchar(50) NOT NULL DEFAULT 'MEDIUM',
  `ip_address` varchar(45) DEFAULT NULL,
  `user_id` varchar(64) DEFAULT NULL,
  `description` text NOT NULL,
  `resolved` int DEFAULT 0,
  `created_at` datetime NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

DROP TABLE IF EXISTS `notifications`;
CREATE TABLE `notifications` (
  `id` varchar(64) NOT NULL,
  `user_id` varchar(64) NOT NULL,
  `title` varchar(255) NOT NULL,
  `message` text NOT NULL,
  `type` varchar(50) DEFAULT 'info',
  `is_read` int DEFAULT 0,
  `created_at` datetime NOT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_notif_user` (`user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------------------
-- 9. LEGAL HOLD PRESERVATION TABLES
-- --------------------------------------------------------------------
DROP TABLE IF EXISTS `legal_holds`;
CREATE TABLE `legal_holds` (
  `id` varchar(64) NOT NULL,
  `case_id` varchar(64) NOT NULL,
  `case_number` varchar(100) DEFAULT NULL,
  `hold_title` varchar(255) NOT NULL,
  `issued_by` varchar(255) NOT NULL,
  `reason` text NOT NULL,
  `status` varchar(50) NOT NULL DEFAULT 'Active',
  `issued_date` datetime NOT NULL,
  `released_date` datetime DEFAULT NULL,
  `created_at` datetime NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

DROP TABLE IF EXISTS `legal_hold_documents`;
CREATE TABLE `legal_hold_documents` (
  `id` varchar(64) NOT NULL,
  `hold_id` varchar(64) NOT NULL,
  `document_id` varchar(64) NOT NULL,
  `locked_at` datetime NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------------------
-- 10. CALENDAR & FORENSIC INVESTIGATION TABLES
-- --------------------------------------------------------------------
DROP TABLE IF EXISTS `calendar_events`;
CREATE TABLE `calendar_events` (
  `id` varchar(64) NOT NULL,
  `title` varchar(255) NOT NULL,
  `type` varchar(100) NOT NULL DEFAULT 'Hearing',
  `court` varchar(255) DEFAULT NULL,
  `judge` varchar(255) DEFAULT NULL,
  `case_number` varchar(100) DEFAULT NULL,
  `case_title` varchar(255) DEFAULT NULL,
  `event_date` datetime NOT NULL,
  `days_left` int DEFAULT 7,
  `priority` varchar(50) DEFAULT 'High',
  `notes` text,
  `created_at` datetime NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

DROP TABLE IF EXISTS `investigations`;
CREATE TABLE `investigations` (
  `id` varchar(64) NOT NULL,
  `title` varchar(255) NOT NULL,
  `case_number` varchar(100) DEFAULT NULL,
  `case_title` varchar(255) DEFAULT NULL,
  `lead_investigator` varchar(255) DEFAULT NULL,
  `status` varchar(50) DEFAULT 'In Progress',
  `evidence_items` int DEFAULT 1,
  `integrity_status` varchar(50) DEFAULT 'Verified',
  `description` text,
  `created_at` datetime NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

DROP TABLE IF EXISTS `investigation_notes`;
CREATE TABLE `investigation_notes` (
  `id` varchar(64) NOT NULL,
  `investigation_id` varchar(64) NOT NULL,
  `author` varchar(255) NOT NULL,
  `content` text NOT NULL,
  `created_at` datetime NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ====================================================================
-- SEED DATA SECTION
-- ====================================================================

-- Seed data for table `roles`
INSERT INTO `roles` (`id`, `name`, `display_name`, `description`, `created_at`) VALUES
('role-super-admin', 'super_admin', 'Super Administrator', 'Unrestricted apex access across all legal records, users, and security controls', '2026-09-12 10:10:19'),
('role-admin', 'admin', 'Administrator', 'Administrative management of users, dockets, and vault settings', '2026-09-12 10:10:19'),
('role-lead-inv', 'lead_investigator', 'Lead Investigator', 'Directs multi-docket investigations and authorizes evidence collection', '2026-09-12 10:10:19'),
('role-investigator', 'investigator', 'Field Investigator', 'Collects, catalogs, and analyzes forensic case evidence', '2026-09-12 10:10:19'),
('role-legal-officer', 'legal_officer', 'Senior Legal Counsel', 'Litigation counsel drafting motions, orders, and courtroom briefs', '2026-09-12 10:10:19'),
('role-paralegal', 'paralegal', 'Paralegal Officer', 'Assists attorneys with docket filings and document organization', '2026-09-12 10:10:19'),
('role-compliance', 'compliance_officer', 'Compliance Officer', 'Oversees statutory compliance, retention mandates, and legal holds', '2026-09-12 10:10:19'),
('role-auditor', 'auditor', 'Judicial Auditor', 'Independent auditor inspecting cryptographic chain of custody and logs', '2026-09-12 10:10:19'),
('role-viewer', 'viewer', 'Read-Only Viewer', 'Restricted spectator clearance with read-only access', '2026-09-12 10:10:19');

-- Seed data for table `permissions`
INSERT INTO `permissions` (`id`, `name`, `description`, `created_at`) VALUES
('perm-6c174360', 'user.create', 'Create official personnel accounts', '2026-09-12 10:10:19'),
('perm-29832262', 'user.view', 'View personnel directory and profiles', '2026-09-12 10:10:19'),
('perm-43b67e78', 'user.update', 'Modify personnel details and assignments', '2026-09-12 10:10:19'),
('perm-436f56c7', 'user.delete', 'Deactivate or expunge personnel accounts', '2026-09-12 10:10:19'),
('perm-b2230da3', 'document.upload', 'Upload and cryptographically ingest legal documents', '2026-09-12 10:10:19'),
('perm-01ec2160', 'document.view', 'View document details and metadata', '2026-09-12 10:10:19'),
('perm-eb6368d1', 'document.download', 'Decrypt and download authorized document files', '2026-09-12 10:10:19'),
('perm-5c4db239', 'document.update', 'Update document metadata and status', '2026-09-12 10:10:19'),
('perm-3ad8f90c', 'document.delete', 'Permanently delete documents (guarded by Legal Hold)', '2026-09-12 10:10:19'),
('perm-8ca13045', 'document.share', 'Share document access with specific users', '2026-09-12 10:10:19'),
('perm-59a1a6bb', 'case.create', 'Initiate new legal docket and investigation case', '2026-09-12 10:10:19'),
('perm-fbb6d4bb', 'case.view', 'View case records and courtroom filings', '2026-09-12 10:10:19'),
('perm-46fc59a8', 'case.update', 'Modify case milestones, statuses, and notes', '2026-09-12 10:10:19'),
('perm-b9a34190', 'case.delete', 'Expunge case docket (guarded by Legal Hold)', '2026-09-12 10:10:19'),
('perm-5b4815a5', 'evidence.upload', 'Register forensic digital and physical evidence', '2026-09-12 10:10:19'),
('perm-f6f89cb4', 'evidence.view', 'Inspect evidence details and chain of custody logs', '2026-09-12 10:10:19'),
('perm-066cf640', 'evidence.transfer', 'Execute cryptographic chain of custody transfer', '2026-09-12 10:10:19'),
('perm-c7820a23', 'audit.view', 'Inspect tamper-evident immutable audit logs', '2026-09-12 10:10:19'),
('perm-54c30c80', 'audit.export', 'Export cryptographic audit trail ledgers', '2026-09-12 10:10:19'),
('perm-9f939e08', 'security.view', 'View security center status and threat telemetry', '2026-09-12 10:10:19'),
('perm-058e578f', 'security.manage', 'Configure permissions, trigger integrity verification & legal holds', '2026-09-12 10:10:19');

-- Seed data for table `role_permissions`
INSERT INTO `role_permissions` (`id`, `role_id`, `permission_id`, `created_at`) VALUES
('rp-role-super-admin-0', 'role-super-admin', 'perm-6c174360', '2026-09-12 10:10:19'),
('rp-role-super-admin-1', 'role-super-admin', 'perm-29832262', '2026-09-12 10:10:19'),
('rp-role-super-admin-2', 'role-super-admin', 'perm-43b67e78', '2026-09-12 10:10:19'),
('rp-role-super-admin-3', 'role-super-admin', 'perm-436f56c7', '2026-09-12 10:10:19'),
('rp-role-super-admin-4', 'role-super-admin', 'perm-b2230da3', '2026-09-12 10:10:19'),
('rp-role-super-admin-5', 'role-super-admin', 'perm-01ec2160', '2026-09-12 10:10:19'),
('rp-role-super-admin-6', 'role-super-admin', 'perm-eb6368d1', '2026-09-12 10:10:19'),
('rp-role-super-admin-7', 'role-super-admin', 'perm-5c4db239', '2026-09-12 10:10:19'),
('rp-role-super-admin-8', 'role-super-admin', 'perm-3ad8f90c', '2026-09-12 10:10:19'),
('rp-role-super-admin-9', 'role-super-admin', 'perm-8ca13045', '2026-09-12 10:10:19'),
('rp-role-super-admin-10', 'role-super-admin', 'perm-59a1a6bb', '2026-09-12 10:10:19'),
('rp-role-super-admin-11', 'role-super-admin', 'perm-fbb6d4bb', '2026-09-12 10:10:19'),
('rp-role-super-admin-12', 'role-super-admin', 'perm-46fc59a8', '2026-09-12 10:10:19'),
('rp-role-super-admin-13', 'role-super-admin', 'perm-b9a34190', '2026-09-12 10:10:19'),
('rp-role-super-admin-14', 'role-super-admin', 'perm-5b4815a5', '2026-09-12 10:10:19'),
('rp-role-super-admin-15', 'role-super-admin', 'perm-f6f89cb4', '2026-09-12 10:10:19'),
('rp-role-super-admin-16', 'role-super-admin', 'perm-066cf640', '2026-09-12 10:10:19'),
('rp-role-super-admin-17', 'role-super-admin', 'perm-c7820a23', '2026-09-12 10:10:19'),
('rp-role-super-admin-18', 'role-super-admin', 'perm-54c30c80', '2026-09-12 10:10:19'),
('rp-role-super-admin-19', 'role-super-admin', 'perm-9f939e08', '2026-09-12 10:10:19'),
('rp-role-super-admin-20', 'role-super-admin', 'perm-058e578f', '2026-09-12 10:10:19'),
('rp-role-admin-0', 'role-admin', 'perm-6c174360', '2026-09-12 10:10:19'),
('rp-role-admin-1', 'role-admin', 'perm-29832262', '2026-09-12 10:10:19'),
('rp-role-admin-2', 'role-admin', 'perm-43b67e78', '2026-09-12 10:10:19'),
('rp-role-admin-3', 'role-admin', 'perm-436f56c7', '2026-09-12 10:10:19'),
('rp-role-admin-4', 'role-admin', 'perm-b2230da3', '2026-09-12 10:10:19'),
('rp-role-admin-5', 'role-admin', 'perm-01ec2160', '2026-09-12 10:10:19'),
('rp-role-admin-6', 'role-admin', 'perm-eb6368d1', '2026-09-12 10:10:19'),
('rp-role-admin-7', 'role-admin', 'perm-5c4db239', '2026-09-12 10:10:19'),
('rp-role-admin-8', 'role-admin', 'perm-3ad8f90c', '2026-09-12 10:10:19'),
('rp-role-admin-9', 'role-admin', 'perm-8ca13045', '2026-09-12 10:10:19'),
('rp-role-admin-10', 'role-admin', 'perm-59a1a6bb', '2026-09-12 10:10:19'),
('rp-role-admin-11', 'role-admin', 'perm-fbb6d4bb', '2026-09-12 10:10:19'),
('rp-role-admin-12', 'role-admin', 'perm-46fc59a8', '2026-09-12 10:10:19'),
('rp-role-admin-13', 'role-admin', 'perm-b9a34190', '2026-09-12 10:10:19'),
('rp-role-admin-14', 'role-admin', 'perm-5b4815a5', '2026-09-12 10:10:19'),
('rp-role-admin-15', 'role-admin', 'perm-f6f89cb4', '2026-09-12 10:10:19'),
('rp-role-admin-16', 'role-admin', 'perm-066cf640', '2026-09-12 10:10:19'),
('rp-role-admin-17', 'role-admin', 'perm-c7820a23', '2026-09-12 10:10:19'),
('rp-role-admin-18', 'role-admin', 'perm-54c30c80', '2026-09-12 10:10:19'),
('rp-role-admin-19', 'role-admin', 'perm-9f939e08', '2026-09-12 10:10:19'),
('rp-role-admin-20', 'role-admin', 'perm-058e578f', '2026-09-12 10:10:19'),
('rp-role-investigator-0', 'role-investigator', 'perm-b2230da3', '2026-09-12 10:10:19'),
('rp-role-investigator-1', 'role-investigator', 'perm-01ec2160', '2026-09-12 10:10:19'),
('rp-role-investigator-2', 'role-investigator', 'perm-eb6368d1', '2026-09-12 10:10:19'),
('rp-role-investigator-3', 'role-investigator', 'perm-fbb6d4bb', '2026-09-12 10:10:19'),
('rp-role-investigator-4', 'role-investigator', 'perm-46fc59a8', '2026-09-12 10:10:19'),
('rp-role-investigator-5', 'role-investigator', 'perm-5b4815a5', '2026-09-12 10:10:19'),
('rp-role-investigator-6', 'role-investigator', 'perm-f6f89cb4', '2026-09-12 10:10:19'),
('rp-role-investigator-7', 'role-investigator', 'perm-066cf640', '2026-09-12 10:10:19'),
('rp-role-investigator-8', 'role-investigator', 'perm-c7820a23', '2026-09-12 10:10:19');

-- Seed data for table `users`
INSERT INTO `users` (`id`, `name`, `email`, `password_hash`, `role`, `badge_number`, `department`, `phone`, `avatar`, `status`, `failed_logins`, `locked_until`, `last_login_at`, `created_at`, `updated_at`) VALUES
('usr-superadmin-01', 'Chief Inspector J. Watson', 'superadmin@sdms.gov.in', '$2y$12$YUPY3ueSV/KsuuhQSKaW3uG3mJR93X04apz0/UH.55a83uoVAYQ1S', 'super_admin', 'DIR-APEX-001', 'Judicial Security & Enforcement', '+91 99000 11223', 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80', 'active', 0, NULL, NULL, '2026-09-12 10:10:19', '2026-09-12 10:10:19'),
('usr-officer-01', 'Officer A. Sharma', 'officer.legal@sdms.gov.in', '$2y$12$YUPY3ueSV/KsuuhQSKaW3uG3mJR93X04apz0/UH.55a83uoVAYQ1S', 'investigator', 'INV-IND-2026-88', 'Cyber Crime & Special Crimes Unit', '+91 98765 43210', 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80', 'active', 0, NULL, NULL, '2026-09-12 10:10:19', '2026-09-12 10:10:19'),
('usr-admin-01', 'Eleanor Vance (Director)', 'admin@jurismatrix.com', '$2y$12$YUPY3ueSV/KsuuhQSKaW3uG3mJR93X04apz0/UH.55a83uoVAYQ1S', 'admin', 'DIR-SEC-001', 'Legal Oversight & Judicial Records', '+91 98111 22334', 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80', 'active', 0, NULL, NULL, '2026-09-12 10:10:19', '2026-09-12 10:10:19'),
('usr-lawyer-01', 'Adv. Marcus Holloway', 'lawyer@jurismatrix.com', '$2y$12$YUPY3ueSV/KsuuhQSKaW3uG3mJR93X04apz0/UH.55a83uoVAYQ1S', 'legal_officer', 'BAR-MH-4421', 'Appellate Prosecution & Defense', '+91 98222 33445', 'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=150&auto=format&fit=crop&q=80', 'active', 0, NULL, NULL, '2026-09-12 10:10:19', '2026-09-12 10:10:19'),
('usr-auditor-01', 'Dr. Aris Thorne (Auditor)', 'auditor@sdms.gov.in', '$2y$12$YUPY3ueSV/KsuuhQSKaW3uG3mJR93X04apz0/UH.55a83uoVAYQ1S', 'auditor', 'AUD-SEC-701', 'Judicial Integrity & Forensic Audit', '+91 98333 44556', 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80', 'active', 0, NULL, NULL, '2026-09-12 10:10:19', '2026-09-12 10:10:19');

-- Seed data for table `user_roles`
INSERT INTO `user_roles` (`id`, `user_id`, `role_id`, `assigned_at`) VALUES
('ur-usr-superadmin-01', 'usr-superadmin-01', 'role-super-admin', '2026-09-12 10:10:19'),
('ur-usr-officer-01', 'usr-officer-01', 'role-investigator', '2026-09-12 10:10:19'),
('ur-usr-admin-01', 'usr-admin-01', 'role-admin', '2026-09-12 10:10:19'),
('ur-usr-lawyer-01', 'usr-lawyer-01', 'role-legal-officer', '2026-09-12 10:10:19'),
('ur-usr-auditor-01', 'usr-auditor-01', 'role-auditor', '2026-09-12 10:10:19');

-- Seed data for table `cases`
INSERT INTO `cases` (`id`, `case_number`, `title`, `description`, `court`, `judge`, `client_name`, `lead_attorney`, `status`, `priority`, `filing_date`, `next_hearing`, `documents_count`, `created_at`, `updated_at`) VALUES
('case-01', 'CASE-2026-001', 'Financial Fraud Investigation', 'Investigation related to multi-million corporate financial fraud in a private holding company.', 'Special Economic Offences Court', 'Hon. Patricia Campbell', 'Enforcement Directorate / State', 'Officer A. Sharma', 'Active', 'High', '2026-06-10', '2026-10-15', 3, '2026-09-12 07:53:12', '2026-09-12 07:53:12'),
('case-02', 'CASE-2026-002', 'Cyber Crime Investigation', 'Unauthorized server infiltration, forensic malware extraction, and data leak breach.', 'Central Cyber Tribunal', 'Hon. Robert Sterling', 'Apex Financial Holdings', 'Officer A. Sharma', 'Active', 'Urgent', '2026-06-08', '2026-09-28', 2, '2026-09-12 07:53:12', '2026-09-12 07:53:12');

-- Seed data for table `documents`
INSERT INTO `documents` (`id`, `case_id`, `title`, `category`, `file_path`, `storage_name`, `encrypted_path`, `encryption_iv`, `encryption_tag`, `is_encrypted`, `file_type`, `file_size`, `sha256_hash`, `legal_hold`, `status`, `summary`, `content_preview`, `uploaded_by`, `created_at`, `updated_at`) VALUES
('doc-001', 'case-01', 'Evidence_Report.pdf', 'Evidence', 'storage/documents/Evidence_Report.pdf', 'Evidence_Report.pdf', NULL, NULL, NULL, 0, 'PDF', 2457600, '8f4b29c09a82e75e114bc4d79124a91cf32b13e9a4f48b59cfc892b98e72a091', 1, 'Approved', 'Forensic Lab Report for Sample EV-001. Analysis Result: Match Found.', 'FORENSIC LAB REPORT - Case No: CASE-2026-001. Result: MATCH CONFIRMED.', 'Officer A. Sharma', '2026-09-12 07:53:12', '2026-09-12 07:53:12'),
('doc-002', 'case-01', 'FIR_Initial_Complaint.pdf', 'FIR', 'storage/documents/FIR_Initial_Complaint.pdf', 'FIR_Initial_Complaint.pdf', NULL, NULL, NULL, 0, 'PDF', 1048576, 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855', 0, 'Approved', 'Initial First Information Report lodged under Section 420/120B IPC.', 'FIRST INFORMATION REPORT - Cyber Cell.', 'Officer A. Sharma', '2026-09-12 07:53:12', '2026-09-12 07:53:12'),
('doc-003', 'case-01', 'Witness_Statement_Executive.pdf', 'Witness Statement', 'storage/documents/Witness_Statement_Executive.pdf', 'Witness_Statement_Executive.pdf', NULL, NULL, NULL, 0, 'PDF', 1258291, '4c72a85e687a7b8e1f5793081e7d23d8c119e8cf19c08d1723f5b083c2718ef2', 0, 'Approved', 'Sworn deposition of Chief Financial Officer.', 'SWORN AFFIDAVIT AND STATEMENT.', 'Officer A. Sharma', '2026-09-12 07:53:12', '2026-09-12 07:53:12');

-- Seed data for table `evidence`
INSERT INTO `evidence` (`id`, `evidence_number`, `case_id`, `name`, `type`, `collected_by`, `collected_date`, `sha256_hash`, `current_location`, `status`, `file_size`, `notes`, `is_tampered`, `document_id`, `file_path`, `file_type`, `mime_type`, `created_at`) VALUES
('evd-001', 'EV-001', 'case-01', 'Digital device (Mobile Phone)', 'Digital Device', 'Officer A. Sharma', '2026-06-10 10:00:00', '8f4b29c09a82e75e114bc4d79124a91cf32b13e9a4f48b59cfc892b98e72a091', 'Evidence Locker', 'Verified', '256 GB Physical Image', 'Encrypted smartphone seized under Search Warrant #401.', 0, 'doc-001', 'storage/documents/Evidence_Report.pdf', 'PDF', 'application/pdf', '2026-09-12 07:53:12'),
('evd-002', 'EV-002', 'case-02', 'Server SAN Controller Hard Drive', 'Storage Medium', 'Officer A. Sharma', '2026-06-08 14:30:00', '9f83b1657ff1fc53b92dc18148a1d65dfc2d4b1fa3d677284addd200126d9069', 'Forensic Lab Unit 4', 'Verified', '1.2 TB Forensic Clone', 'Primary database drive recovered from server room.', 0, NULL, NULL, NULL, NULL, '2026-09-12 07:53:12');

-- Seed data for table `custody_logs`
INSERT INTO `custody_logs` (`id`, `evidence_id`, `from_person`, `to_person`, `transfer_date`, `purpose`, `location`, `signature`, `previous_hash`, `current_hash`, `created_at`) VALUES
('cst-001', 'evd-001', 'Suspect Premises', 'Officer A. Sharma', '2026-06-10 10:00:00', 'Seizure at Search Location', 'Crime Scene Site #1', 'SIG-SHA256-OFFICER-A-01', NULL, NULL, '2026-09-12 07:53:12'),
('cst-002', 'evd-001', 'Officer A. Sharma', 'Officer B (Forensic Lab)', '2026-06-11 11:30:00', 'Transferred for Bitstream Analysis', 'Central Cyber Forensic Lab', 'SIG-SHA256-LAB-TECH-02', NULL, NULL, '2026-09-12 07:53:12'),
('cst-003', 'evd-001', 'Officer B (Forensic Lab)', 'Custody Officer', '2026-06-12 15:45:00', 'Returned to Secure Evidence Vault', 'Secure Evidence Locker B-04', 'SIG-SHA256-CUSTODY-MGR-03', NULL, NULL, '2026-09-12 07:53:12');

-- Seed data for table `legal_holds`
INSERT INTO `legal_holds` (`id`, `case_id`, `case_number`, `hold_title`, `issued_by`, `reason`, `status`, `issued_date`, `released_date`, `created_at`) VALUES
('hold-001', 'case-01', 'CASE-2026-001', 'Judicial Evidence Preservation Order #401', 'Special Economic Offences Court', 'Statutory preservation mandate under judicial subpoena; permanent deletion prohibited.', 'Active', '2026-06-10 09:00:00', NULL, '2026-09-12 10:10:19');

-- Seed data for table `calendar_events`
INSERT INTO `calendar_events` (`id`, `title`, `type`, `court`, `judge`, `case_number`, `case_title`, `event_date`, `days_left`, `priority`, `notes`, `created_at`) VALUES
('evt-1', 'Preliminary Injunction Hearing', 'Court Hearing', 'Special Economic Offences Court', 'Hon. Patricia Campbell', 'CASE-2026-001', 'Financial Fraud Investigation', '2026-09-15 07:53:12', 3, 'Critical', 'Oral arguments regarding preliminary injunction motion to freeze trade secret assets.', '2026-09-12 07:53:12'),
('evt-2', 'Mandatory Discovery Production Cutoff', 'Filing Deadline', 'Commercial Appellate Division', 'Hon. Robert Sterling', 'CASE-2026-044', 'Apex Financial Forensic Audit', '2026-09-17 07:53:12', 5, 'High', 'Final deadline to serve second set of interrogatories and digital forensic extraction images.', '2026-09-12 07:53:12'),
('evt-3', 'Forensic Hard Drive Evidence Submission', 'Evidence Submission', 'Forensic Discovery Vault Room', 'Special Master Appointment', 'CASE-2026-001', 'Financial Fraud Investigation', '2026-09-21 07:53:12', 9, 'Medium', 'Delivery of bit-stream copy of defendant server drives under protective order.', '2026-09-12 07:53:12');

-- Seed data for table `investigations`
INSERT INTO `investigations` (`id`, `title`, `case_number`, `case_title`, `lead_investigator`, `status`, `evidence_items`, `integrity_status`, `description`, `created_at`) VALUES
('inv-01', 'Digital Forensic Extraction & Bitstream Imaging', 'CASE-2026-001', 'Financial Fraud Investigation', 'Cyber Crime & Special Crimes Unit', 'In Progress', 2, 'Verified', 'Bit-stream forensic copy extraction from Seagate Enterprise drive under hardware write-blocker.', '2026-09-12 07:53:12');

-- Seed data for table `investigation_notes`
INSERT INTO `investigation_notes` (`id`, `investigation_id`, `author`, `content`, `created_at`) VALUES
('note-01', 'inv-01', 'Senior Forensic Examiner', 'Physical write-blocker attached to origin drive. SHA-256 baseline hash computed and stamped into legal ledger.', '2026-09-12 07:53:12');

-- Seed data for table `audit_logs`
INSERT INTO `audit_logs` (`id`, `user_name`, `action`, `entity_type`, `entity_name`, `ip_address`, `details`, `sha256_seal`, `status`, `created_at`, `user_id`, `module`, `resource_id`, `user_agent`, `previous_hash`, `current_hash`) VALUES
('log-001', 'Officer A', 'UPLOADED', 'Document', 'Evidence_Report.pdf', '10.0.4.12', 'Initial cryptographic ingestion. SHA-256 seal stamped.', '19d9bf46ca2f2b9354c95a7fbbae58ded9e59e27b198d2dedd525b49c018f6da', 'Success', '2026-06-10 10:32:00', 'Officer A', 'Document', 'Evidence_Report.pdf', 'DocSecure SDMS Client', '0000000000000000000000000000000000000000000000000000000000000000', '19d9bf46ca2f2b9354c95a7fbbae58ded9e59e27b198d2dedd525b49c018f6da'),
('log-002', 'Officer B', 'VIEWED', 'Document', 'Evidence_Report.pdf', '10.0.4.18', 'Access authorized under Case CASE-2026-001.', '2276b78da8e4e173e9e3dcdb27418fd5ee59646e68149f71a1de9bc37ad0d2a0', 'Success', '2026-06-10 10:35:00', 'Officer B', 'Document', 'Evidence_Report.pdf', 'DocSecure SDMS Client', '19d9bf46ca2f2b9354c95a7fbbae58ded9e59e27b198d2dedd525b49c018f6da', '2276b78da8e4e173e9e3dcdb27418fd5ee59646e68149f71a1de9bc37ad0d2a0'),
('log-003', 'Officer B', 'DOWNLOADED', 'Document', 'Evidence_Report.pdf', '10.0.4.18', 'Secure watermarked export downloaded.', '9b743c994dd619e5f50e8b07ee42b489a82cc3b562c1035d1082336b911763cf', 'Success', '2026-06-10 11:10:00', 'Officer B', 'Document', 'Evidence_Report.pdf', 'DocSecure SDMS Client', '2276b78da8e4e173e9e3dcdb27418fd5ee59646e68149f71a1de9bc37ad0d2a0', '9b743c994dd619e5f50e8b07ee42b489a82cc3b562c1035d1082336b911763cf'),
('log-004', 'Officer A', 'UPLOADED NEW VERSION', 'Document', 'Evidence_Report.pdf', '10.0.4.12', 'Updated forensic appendix. Hash updated.', '31c6afa735374c2639b7e037f857d7caa87dcbe5d57046e8a1a349219f0d4348', 'Success', '2026-06-10 11:20:00', 'Officer A', 'Document', 'Evidence_Report.pdf', 'DocSecure SDMS Client', '9b743c994dd619e5f50e8b07ee42b489a82cc3b562c1035d1082336b911763cf', '31c6afa735374c2639b7e037f857d7caa87dcbe5d57046e8a1a349219f0d4348');

SET FOREIGN_KEY_CHECKS = 1;
COMMIT;
