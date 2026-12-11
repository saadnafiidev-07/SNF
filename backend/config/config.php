<?php
declare(strict_types=1);

/**
 * SNF - Backend configuration.
 * Default XAMPP values: user "root", empty password.
 * Change them here if your MySQL setup is different.
 */
return [
    'db' => [
        'host'    => '127.0.0.1',
        'port'    => 3306,
        'name'    => 'snf_db',
        'user'    => 'root',
        'pass'    => '',
        'charset' => 'utf8mb4',
    ],

    'session_name' => 'snf_session',

    // true while developing (shows error details), false in production.
    'debug' => true,

    // Failed login attempts allowed per email + IP in the time window.
    'login_max_attempts'   => 5,
    'login_window_minutes' => 15,
];