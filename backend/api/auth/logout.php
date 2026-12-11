<?php
declare(strict_types=1);

require __DIR__ . '/../../includes/bootstrap.php';

require_method('POST');

destroy_session();

ok([], 'Logged out.', 'LOGGED_OUT');