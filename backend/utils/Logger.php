<?php
// backend/utils/Logger.php
// Enterprise Security Event & Access Logger

class Logger {
    private static function getLogDir(): string {
        $dir = dirname(__DIR__) . '/storage/logs';
        if (!is_dir($dir)) {
            mkdir($dir, 0777, true);
        }
        return $dir;
    }

    private static function write(string $file, string $level, string $message, array $context = []): void {
        $dir = self::getLogDir();
        $filePath = "{$dir}/{$file}";

        $timestamp = date('Y-m-d H:i:s');
        $ip = $_SERVER['REMOTE_ADDR'] ?? '127.0.0.1';
        $method = $_SERVER['REQUEST_METHOD'] ?? 'CLI';
        $uri = $_SERVER['REQUEST_URI'] ?? '-';
        $ua = $_SERVER['HTTP_USER_AGENT'] ?? 'Unknown';

        $contextStr = !empty($context) ? ' ' . json_encode($context, JSON_UNESCAPED_SLASHES) : '';
        $entry = sprintf("[%s] [%s] [%s] %s %s - %s%s\n", $timestamp, strtoupper($level), $ip, $method, $uri, $message, $contextStr);

        file_put_contents($filePath, $entry, FILE_APPEND | LOCK_EX);
    }

    public static function info(string $message, array $context = []): void {
        self::write('access.log', 'INFO', $message, $context);
    }

    public static function warning(string $message, array $context = []): void {
        self::write('security.log', 'WARNING', $message, $context);
    }

    public static function error(string $message, array $context = []): void {
        self::write('security.log', 'ERROR', $message, $context);
    }

    public static function security(string $event, array $context = []): void {
        self::write('security.log', 'SECURITY_EVENT', $event, $context);
    }

    public static function rateLimit(string $message, array $context = []): void {
        self::write('rate_limit.log', 'RATE_LIMIT', $message, $context);
    }
}
