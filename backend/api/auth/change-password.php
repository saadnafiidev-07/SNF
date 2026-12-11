<?php
declare(strict_types=1);

require __DIR__ . '/../../includes/bootstrap.php';

require_method('POST');

$current = require_login();
$input   = json_input();

// Passwords are never trimmed: spaces can be part of a password.
$currentPassword = is_string($input['currentPassword'] ?? null) ? $input['currentPassword'] : '';
$newPassword     = is_string($input['newPassword'] ?? null) ? $input['newPassword'] : '';
$confirm         = $input['confirmPassword'] ?? null;

/* ---------- validation ---------- */

$errors = [];

if ($currentPassword === '') {
    $errors['currentPassword'] = 'REQUIRED';
}

if (strlen($newPassword) < 8) {
    $errors['newPassword'] = 'PASSWORD_TOO_SHORT';
} elseif (strlen($newPassword) > 72) {
    $errors['newPassword'] = 'PASSWORD_TOO_LONG';
}

if (is_string($confirm) && $confirm !== $newPassword) {
    $errors['confirmPassword'] = 'PASSWORD_MISMATCH';
}

if ($errors) {
    fail(422, 'VALIDATION_ERROR', 'Please check the highlighted fields.', $errors);
}

/* ---------- verify the current password ---------- */

if (too_many_attempts($current['email'])) {
    fail(429, 'TOO_MANY_ATTEMPTS', 'Too many failed attempts. Try again later.');
}

$pdo  = db();
$stmt = $pdo->prepare('SELECT password_hash FROM users WHERE id = ? LIMIT 1');
$stmt->execute([$current['id']]);

$row = $stmt->fetch();

if (!$row || !password_verify($currentPassword, $row['password_hash'])) {
    record_failed_attempt($current['email']);

    fail(403, 'WRONG_PASSWORD', 'The current password is incorrect.', [
        'currentPassword' => 'WRONG_PASSWORD',
    ]);
}

/* ---------- save ---------- */

$pdo->prepare('UPDATE users SET password_hash = ? WHERE id = ?')
    ->execute([password_hash($newPassword, PASSWORD_DEFAULT), $current['id']]);

clear_attempts($current['email']);
session_regenerate_id(true);

ok([], 'Password changed.', 'PASSWORD_CHANGED');