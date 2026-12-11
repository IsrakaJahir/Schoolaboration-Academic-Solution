<?php
/**
 * Shared database connection.
 *
 * Settings are read from environment variables so that credentials are not hard-coded:
 *   DB_HOST (default: localhost), DB_USER (default: root), DB_PASS (default: empty), DB_NAME (default: schoolaboration)
 */
if (!function_exists('db')) {
    function db(): mysqli
    {
        static $conn = null;
        if ($conn === null) {
            mysqli_report(MYSQLI_REPORT_OFF);
            $conn = mysqli_connect(
                getenv('DB_HOST') ?: 'localhost',
                getenv('DB_USER') ?: 'root',
                getenv('DB_PASS') ?: '',
                getenv('DB_NAME') ?: 'schoolaboration'
            );
            if (!$conn) {
                http_response_code(500);
                die('Database connection failed. Check the DB_* settings and that the schema in database/schema.sql is imported.');
            }
            mysqli_set_charset($conn, 'utf8mb4');
        }
        return $conn;
    }
}

$conn = db();
