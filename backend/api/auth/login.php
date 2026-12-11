<?php
declare(strict_types=1);

require __DIR__ . '/../../includes/bootstrap.php';

require_method('POST');

$input = json_input();

$email    = strtolower(input_string($input, 'email'));
$password = is_string($input['password'] ?? null) ? $input['password'] : '';

if ($email === '' || $password === '') {
    fail(422, 'VALIDATION_ERROR', 'Email and password are required.', [
        'email'    => $email === '' ? 'REQUIRED' : 'OK',
        'password' => $password === '' ? 'REQUIRED' : 'OK',
    ]);
}

$pdo = db();

/* ---------- brute-force protection ---------- */

if (too_many_attempts($email)) {
    fail(429, 'TOO_MANY_ATTEMPTS', 'Too many failed attempts. Try again later.');
}

/* ---------- check the credentials ---------- */

$stmt = $pdo->prepare(
    'SELECT id, first_name, last_name, email, phone, role, password_hash
     FROM users WHERE email = ? LIMIT 1'
);
$stmt->execute([$email]);

$user = $stmt->fetch();

// Hash something even for unknown emails so both cases take a similar time.
$hash  = $user['password_hash'] ?? password_hash('snf-dummy-password', PASSWORD_DEFAULT);
$valid = password_verify($password, $hash) && $user;

if (!$valid) {
    record_failed_attempt($email);

    // Same message for "unknown email" and "wrong password".
    fail(401, 'INVALID_CREDENTIALS', 'Incorrect email or password.');
}

/* ---------- success ---------- */

clear_attempts($email);

if (password_needs_rehash($user['password_hash'], PASSWORD_DEFAULT)) {
    $pdo->prepare('UPDATE users SET password_hash = ? WHERE id = ?')
        ->execute([password_hash($password, PASSWORD_DEFAULT), $user['id']]);
}

start_session();
session_regenerate_id(true);

$_SESSION['user_id'] = (int) $user['id'];

ok(['user' => user_payload($user)], 'Logged in.', 'LOGGED_IN');