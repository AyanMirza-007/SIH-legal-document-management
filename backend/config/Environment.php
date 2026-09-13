<?php
// backend/config/Environment.php
// Robust Environment Variable Loader & Security Configuration Manager

class Environment {
    private static bool $loaded = false;
    private static array $vars = [];

    public static function load(): void {
        if (self::$loaded) {
            return;
        }

        $envFile = dirname(__DIR__) . '/.env';
        if (file_exists($envFile)) {
            $lines = file($envFile, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES);
            foreach ($lines as $line) {
                $line = trim($line);
                if (empty($line) || str_starts_with($line, '#') || !str_contains($line, '=')) {
                    continue;
                }

                [$k, $v] = explode('=', $line, 2);
                $k = trim($k);
                $v = trim($v);

                // Strip surrounding quotes if present
                if ((str_starts_with($v, '"') && str_ends_with($v, '"')) ||
                    (str_starts_with($v, "'") && str_ends_with($v, "'"))) {
                    $v = substr($v, 1, -1);
                }

                self::$vars[$k] = $v;
                putenv("{$k}={$v}");
                $_ENV[$k] = $v;
                $_SERVER[$k] = $v;
            }
        }

        self::$loaded = true;
    }

    public static function get(string $key, mixed $default = null): mixed {
        self::load();

        if (array_key_exists($key, self::$vars)) {
            return self::$vars[$key];
        }

        $envVal = getenv($key);
        if ($envVal !== false) {
            return $envVal;
        }

        if (isset($_ENV[$key])) {
            return $_ENV[$key];
        }

        return $default;
    }

    public static function has(string $key): bool {
        self::load();
        return array_key_exists($key, self::$vars) || getenv($key) !== false || isset($_ENV[$key]);
    }

    public static function isProduction(): bool {
        return strtolower((string)self::get('APP_ENV', 'development')) === 'production';
    }

    public static function isDebug(): bool {
        $val = strtolower((string)self::get('APP_DEBUG', 'true'));
        return in_array($val, ['1', 'true', 'yes', 'on'], true);
    }
}
