<?php
// backend/utils/Validator.php

class Validator {
    public static function getJsonInput(): array {
        $raw = file_get_contents('php://input');
        if (empty($raw)) {
            return $_POST ?: [];
        }

        $decoded = json_decode($raw, true);
        return is_array($decoded) ? $decoded : [];
    }

    public static function validate(array $data, array $rules): array {
        $errors = [];

        foreach ($rules as $field => $ruleList) {
            $value = $data[$field] ?? null;
            $rulesArray = explode('|', $ruleList);

            foreach ($rulesArray as $rule) {
                if ($rule === 'required' && (is_null($value) || trim((string)$value) === '')) {
                    $errors[$field] = "Field '{$field}' is required.";
                    break;
                }

                if ($rule === 'email' && $value && !filter_var($value, FILTER_VALIDATE_EMAIL)) {
                    $errors[$field] = "Field '{$field}' must be a valid email address.";
                    break;
                }

                if (str_starts_with($rule, 'min:') && $value) {
                    $min = (int)substr($rule, 4);
                    if (strlen((string)$value) < $min) {
                        $errors[$field] = "Field '{$field}' must have at least {$min} characters.";
                        break;
                    }
                }
            }
        }

        return $errors;
    }
}
