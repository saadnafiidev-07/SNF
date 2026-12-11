<?php
declare(strict_types=1);

/**
 * Setup check: open http://localhost/SNF/backend/api/health.php
 * It must answer "success": true once XAMPP and the database are ready.
 */
require __DIR__ . '/../includes/bootstrap.php';

require_method('GET');

$tables = db()->query('SHOW TABLES')->fetchAll(PDO::FETCH_COLUMN);

ok([
    'database' => config('db.name'),
    'tables'   => count($tables),
    'php'      => PHP_VERSION,
], 'Backend is working.', 'HEALTHY');