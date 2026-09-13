<?php
// backend/middleware/SecurityMiddleware.php
// Enterprise Security Headers, Global XSS Sanitization, and Input Hardening Middleware

require_once __DIR__ . '/../utils/SecurityHelper.php';
require_once __DIR__ . '/../utils/Logger.php';

class SecurityMiddleware {
    public static function apply(): void {
        // 1. Enforce Strict HTTP Response Security Headers
        header("X-Content-Type-Options: nosniff");
        header("X-Frame-Options: DENY");
        header("Referrer-Policy: strict-origin-when-cross-origin");
        header("X-XSS-Protection: 1; mode=block");
        header("Permissions-Policy: camera=(), microphone=(), geolocation=()");

        // Enforce Content-Security-Policy (CSP)
        header("Content-Security-Policy: default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https:; font-src 'self' data: https:;");

        // Strict Transport Security when accessed via SSL/TLS
        if ((!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') || ($_SERVER['SERVER_PORT'] ?? '') == 443) {
            header("Strict-Transport-Security: max-age=31536000; includeSubDomains");
        }

        // 2. Deep sanitize $_GET and $_POST parameters against XSS
        if (!empty($_GET)) {
            $_GET = SecurityHelper::sanitizeInput($_GET);
        }
        if (!empty($_POST)) {
            $_POST = SecurityHelper::sanitizeInput($_POST);
        }
    }
}
