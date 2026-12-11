<?php
declare(strict_types=1);

require __DIR__ . '/../../includes/bootstrap.php';

require_method('GET');

$user = current_user();

// A visitor who is not logged in is a normal case, not an error.
ok(['user' => $user ? user_payload($user) : null]);