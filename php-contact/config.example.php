<?php
/**
 * Copy this file to config.php and fill in the real values.
 * config.php is in .gitignore: never commit passwords.
 */
return [
    // MySQL (XAMPP default: user "root", empty password)
    'db_host' => '127.0.0.1',
    'db_name' => 'lola_downtown',
    'db_user' => 'root',
    'db_pass' => '',

    // Email notification. Leave notify_to empty to only save to the database.
    'notify_to'   => '',                          // e.g. 'info@loladowntown.com'
    'notify_from' => 'no-reply@example.com',       // an address on the server's own domain

    // Random string used to hash visitor IPs (rate limiting without storing raw IPs)
    'ip_salt' => 'change-me-to-a-long-random-string',

    // Websites allowed to send the form to api.php (exact address, no trailing slash)
    'allowed_origins' => [
        'http://localhost:3000',            // local Next.js (npm run dev)
        // 'https://www.loladowntown.com',  // the live website, once it is on your server
    ],

    // Max messages per IP per hour
    'rate_limit_per_hour' => 5,
];
