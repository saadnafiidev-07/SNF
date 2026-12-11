<?php
declare(strict_types=1);

require __DIR__ . '/../../includes/bootstrap.php';

require_method('POST');

$input = json_input();

$firstName = input_string($input, 'firstName');
$lastName  = input_string($input, 'lastName');
$email     = strtolower(input_string($input, 'email'));
$phone     = input_string($input, 'phone');
$password  = is_string($input['password'] ?? null) ? $input['password'] : '';
$confirm   = $input['confirmPassword'] ?? null;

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

if (strlen($password) < 8) {
    $errors['password'] = 'PASSWORD_TOO_SHORT';
} elseif (strlen($password) > 72) {
    $errors['password'] = 'PASSWORD_TOO_LONG';
}

if (is_string($confirm) && $confirm !== $password) {
    $errors['confirmPassword'] = 'PASSWORD_MISMATCH';
}

if ($errors) {
    fail(422, 'VALIDATION_ERROR', 'Please check the highlighted fields.', $errors);
}

/* ---------- create the account ---------- */

$pdo = db();

$check = $pdo->prepare('SELECT id FROM users WHERE email = ? LIMIT 1');
$check->execute([$email]);

if ($check->fetch()) {
    fail(409, 'EMAIL_EXISTS', 'This email is already registered.', ['email' => 'EMAIL_EXISTS']);
}

try {
    $insert = $pdo->prepare(
        'INSERT INTO users (first_name, last_name, email, phone, password_hash)
         VALUES (?, ?, ?, ?, ?)'
    );

    $insert->execute([
        $firstName,
        $lastName,
        $email,
        $phone !== '' ? $phone : null,
        password_hash($password, PASSWORD_DEFAULT),
    ]);
} catch (PDOException $error) {
    // Two requests with the same email at the same time.
    if ($error->getCode() === '23000') {
        fail(409, 'EMAIL_EXISTS', 'This email is already registered.', ['email' => 'EMAIL_EXISTS']);
    }

    throw $error;
}

ok([
    'user' => user_payload([
        'id'         => $pdo->lastInsertId(),
        'first_name' => $firstName,
        'last_name'  => $lastName,
        'email'      => $email,
        'phone'      => $phone,
        'role'       => 'customer',
    ]),
], 'Account created.', 'REGISTERED', 201);