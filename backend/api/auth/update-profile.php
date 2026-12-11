<?php
declare(strict_types=1);

require __DIR__ . '/../../includes/bootstrap.php';

require_method('POST');

$current = require_login();
$input   = json_input();

$firstName = input_string($input, 'firstName');
$lastName  = input_string($input, 'lastName');
$email     = strtolower(input_string($input, 'email'));
$phone     = input_string($input, 'phone');

/* ---------- validation ---------- */

$errors = [];

if ($firstName === '' || mb_strlen($firstName) > 60) {
    $errors['firstName'] = 'REQUIRED';
}

if ($lastName === '' || mb_strlen($lastName) > 60) {
    $errors['lastName'] = 'REQUIRED';
}

if ($email === '' || mb_strlen($email) > 190 || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
    $errors['email'] = 'INVALID_EMAIL';
}

if ($phone !== '' && !preg_match('/^[0-9+()\-\s]{6,30}$/', $phone)) {
    $errors['phone'] = 'INVALID_PHONE';
}

if ($errors) {
    fail(422, 'VALIDATION_ERROR', 'Please check the highlighted fields.', $errors);
}

/* ---------- update ---------- */

$pdo = db();

$duplicate = $pdo->prepare('SELECT id FROM users WHERE email = ? AND id <> ? LIMIT 1');
$duplicate->execute([$email, $current['id']]);

if ($duplicate->fetch()) {
    fail(409, 'EMAIL_EXISTS', 'This email is already registered.', ['email' => 'EMAIL_EXISTS']);
}

try {
    $update = $pdo->prepare(
        'UPDATE users SET first_name = ?, last_name = ?, email = ?, phone = ? WHERE id = ?'
    );

    $update->execute([
        $firstName,
        $lastName,
        $email,
        $phone !== '' ? $phone : null,
        $current['id'],
    ]);
} catch (PDOException $error) {
    if ($error->getCode() === '23000') {
        fail(409, 'EMAIL_EXISTS', 'This email is already registered.', ['email' => 'EMAIL_EXISTS']);
    }

    throw $error;
}

ok([
    'user' => user_payload([
        'id'         => $current['id'],
        'first_name' => $firstName,
        'last_name'  => $lastName,
        'email'      => $email,
        'phone'      => $phone,
        'role'       => $current['role'],
    ]),
], 'Profile updated.', 'PROFILE_UPDATED');