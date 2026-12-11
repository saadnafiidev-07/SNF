<?php
declare(strict_types=1);

/**
 * SNF - Backend bootstrap.
 * Every API endpoint includes this file: config, JSON helpers,
 * database connection (PDO) and session handling.
 *
 * Response format (always JSON):
 *   success: { "success": true,  "code": "OK",    "message": "", "data": {...} }
 *   failure: { "success": false, "code": "ERROR", "message": "", "errors": {...} }
 * The "code" is stable, so the frontend can translate it (EN / FR / AR).
 */

$GLOBALS['snf_config'] = require __DIR__ . '/../config/config.php';

ini_set('display_errors', '0');
ini_set('log_errors', '1');

/* =========================
   CONFIG
========================= */

function config(string $key, $default = null)
{
    $value = $GLOBALS['snf_config'];

    foreach (explode('.', $key) as $part) {
        if (!is_array($value) || !array_key_exists($part, $value)) {
            return $default;
        }

        $value = $value[$part];
    }

    return $value;
}

/* =========================
   JSON RESPONSES
========================= */

function respond(int $status, array $payload): void
{
    http_response_code($status);

    header('Content-Type: application/json; charset=utf-8');
    header('X-Content-Type-Options: nosniff');
    header('Cache-Control: no-store');

    echo json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

function ok(array $data = [], string $message = '', string $code = 'OK', int $status = 200): void
{
    respond($status, [
        'success' => true,
        'code'    => $code,
        'message' => $message,
        'data'    => $data === [] ? new stdClass() : $data,
    ]);
}

function fail(int $status, string $code, string $message, array $errors = []): void
{
    respond($status, [
        'success' => false,
        'code'    => $code,
        'message' => $message,
        'errors'  => $errors === [] ? new stdClass() : $errors,
    ]);
}

set_exception_handler(function (Throwable $error): void {
    error_log('[SNF] ' . $error->getMessage() . ' in ' . $error->getFile() . ':' . $error->getLine());

    fail(
        500,
        'SERVER_ERROR',
        config('debug', false) ? $error->getMessage() : 'Unexpected server error.'
    );
});

/* =========================
   REQUEST HELPERS
========================= */

function require_method(string $method): void
{
    if (($_SERVER['REQUEST_METHOD'] ?? '') !== $method) {
        header('Allow: ' . $method);
        fail(405, 'METHOD_NOT_ALLOWED', 'Method not allowed.');
    }
}

/**
 * Reads the JSON body. Requiring the application/json content type
 * also blocks cross-site HTML form posts (basic CSRF protection).
 */
function json_input(): array
{
    $type = $_SERVER['CONTENT_TYPE'] ?? '';

    if (stripos($type, 'application/json') !== 0) {
        fail(415, 'UNSUPPORTED_MEDIA_TYPE', 'Content-Type must be application/json.');
    }

    $raw = file_get_contents('php://input');

    if ($raw === false || trim($raw) === '') {
        return [];
    }

    $data = json_decode($raw, true);

    if (!is_array($data)) {
        fail(400, 'INVALID_JSON', 'The request body is not valid JSON.');
    }

    return $data;
}

function input_string(array $input, string $key): string
{
    $value = $input[$key] ?? '';

    return is_string($value) ? trim($value) : '';
}

function client_ip(): string
{
    return substr((string) ($_SERVER['REMOTE_ADDR'] ?? '0.0.0.0'), 0, 45);
}

/* =========================
   DATABASE
========================= */

function db(): PDO
{
    static $pdo = null;

    if ($pdo instanceof PDO) {
        return $pdo;
    }

    $db = config('db');

    $dsn = sprintf(
        'mysql:host=%s;port=%d;dbname=%s;charset=%s',
        $db['host'],
        $db['port'],
        $db['name'],
        $db['charset']
    );

    $pdo = new PDO($dsn, $db['user'], $db['pass'], [
        PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES   => false,
    ]);

    return $pdo;
}

/* =========================
   SESSION + CURRENT USER
========================= */

function start_session(): void
{
    if (session_status() === PHP_SESSION_ACTIVE) {
        return;
    }

    $https = !empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off';

    session_name((string) config('session_name', 'snf_session'));

    session_set_cookie_params([
        'lifetime' => 0,
        'path'     => '/',
        'secure'   => $https,
        'httponly' => true,
        'samesite' => 'Lax',
    ]);

    session_start();
}

function current_user(): ?array
{
    start_session();

    $id = $_SESSION['user_id'] ?? null;

    if (!$id) {
        return null;
    }

    $stmt = db()->prepare(
        'SELECT id, first_name, last_name, email, phone, role FROM users WHERE id = ? LIMIT 1'
    );
    $stmt->execute([$id]);

    $user = $stmt->fetch();

    if (!$user) {
        unset($_SESSION['user_id']);
        return null;
    }

    return $user;
}

function require_login(): array
{
    $user = current_user();

    if (!$user) {
        fail(401, 'NOT_AUTHENTICATED', 'Please log in.');
    }

    return $user;
}

/** Same shape the frontend already uses (firstName, lastName, ...). */
function user_payload(array $user): array
{
    return [
        'id'        => (int) $user['id'],
        'firstName' => $user['first_name'],
        'lastName'  => $user['last_name'],
        'email'     => $user['email'],
        'phone'     => $user['phone'] ?? '',
        'role'      => $user['role'],
    ];
}

/* =========================
   LOGIN THROTTLING
   Shared by login, password change and account deletion.
========================= */

function too_many_attempts(string $email): bool
{
    $window = max(1, (int) config('login_window_minutes', 15));

    $stmt = db()->prepare(
        'SELECT COUNT(*) FROM login_attempts
         WHERE email = ? AND ip = ? AND attempted_at > (NOW() - INTERVAL ' . $window . ' MINUTE)'
    );
    $stmt->execute([$email, client_ip()]);

    return (int) $stmt->fetchColumn() >= (int) config('login_max_attempts', 5);
}

function record_failed_attempt(string $email): void
{
    db()->prepare('INSERT INTO login_attempts (email, ip) VALUES (?, ?)')
        ->execute([$email, client_ip()]);
}

function clear_attempts(string $email): void
{
    db()->prepare('DELETE FROM login_attempts WHERE email = ?')->execute([$email]);
}

/* =========================
   LOGOUT HELPER
========================= */

function destroy_session(): void
{
    start_session();

    $_SESSION = [];

    if (ini_get('session.use_cookies')) {
        $params = session_get_cookie_params();

        setcookie(session_name(), '', [
            'expires'  => time() - 3600,
            'path'     => $params['path'],
            'domain'   => $params['domain'],
            'secure'   => $params['secure'],
            'httponly' => $params['httponly'],
            'samesite' => 'Lax',
        ]);
    }

    session_destroy();
}