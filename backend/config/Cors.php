<?php
// backend/config/Cors.php
// Enterprise CORS Handler with Origin Validation and Preflight Management

require_once __DIR__ . '/Environment.php';

class Cors {
    public static function handle(): void {
        $allowedOrigins = [
            'http://localhost:5173',
            'http://127.0.0.1:5173',
            'http://localhost:3000',
            'http://127.0.0.1:3000',
            'http://localhost:8000',
            'http://127.0.0.1:8000',
        ];

        // Additional origins configured via environment variable
        $customOrigin = Environment::get('CORS_ALLOWED_ORIGINS');
        if ($customOrigin) {
            $splits = explode(',', $customOrigin);
            foreach ($splits as $co) {
                $trimmed = trim($co);
                if (!empty($trimmed)) {
                    $allowedOrigins[] = $trimmed;
                }
            }
        }

        $origin = $_SERVER['HTTP_ORIGIN'] ?? '';
        $isDevelopment = !Environment::isProduction();

        if (in_array($origin, $allowedOrigins, true)) {
            header("Access-Control-Allow-Origin: {$origin}");
            header("Access-Control-Allow-Credentials: true");
        } elseif ($isDevelopment) {
            // Permissive in local dev only if origin isn't on strict whitelist
            header("Access-Control-Allow-Origin: " . ($origin ?: '*'));
        } else {
            header("Access-Control-Allow-Origin: " . ($allowedOrigins[0] ?? 'null'));
        }

        header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS, PATCH");
        header("Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With, Accept, X-SDMS-Client-ID");
        header("Access-Control-Max-Age: 86400");
        header("Vary: Origin");

        // Handle preflight OPTIONS request immediately
        if (($_SERVER['REQUEST_METHOD'] ?? '') === 'OPTIONS') {
            http_response_code(200);
            exit;
        }
    }
}
