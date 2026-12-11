<?php
declare(strict_types=1);

require __DIR__ . '/../../includes/bootstrap.php';

/**
 * Permanently deletes the logged-in user's account.
 * Addresses and wishlist are removed (ON DELETE CASCADE).
 * Past orders are kept for accounting, with user_id set to NULL.
 */
require_method('POST');

$current = require_login();
$input   = json_input();

$password = is_string($input['password'] ?? null) ? $input['password'] : '';

if ($password === '') {
    fail(422, 'VALIDATION_ERROR', 'Enter your password to confirm.', ['password' => 'REQUIRED']);
}

if (too_many_attempts($current['email'])) {
    fail(429, 'TOO_MANY_ATTEMPTS', 'Too many failed attempts. Try again later.');
}

$pdo  = db();
$stmt = $pdo->prepare('SELECT password_hash FROM users WHERE id = ? LIMIT 1');
$stmt->execute([$current['id']]);

$row = $stmt->fetch();

if (!$row || !password_verify($password, $row['password_hash'])) {
    record_failed_attempt($current['email']);

    fail(403, 'WRONG_PASSWORD', 'The password is incorrect.', ['password' => 'WRONG_PASSWORD']);
}

$pdo->prepare('DELETE FROM users WHERE id = ?')->execute([$current['id']]);

clear_attempts($current['email']);
destroy_session();

ok([], 'Account deleted.', 'ACCOUNT_DELETED');