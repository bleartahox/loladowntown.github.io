<?php
/**
 * Lola Downtown: shared contact-form logic.
 * Used by contact.php (the plain PHP page) and api.php (the JSON endpoint
 * the website's own form on /contact talks to).
 */
declare(strict_types=1);

function contact_config(): array
{
    $file = __DIR__ . '/config.php';
    if (!is_file($file)) {
        http_response_code(500);
        exit('Mungon config.php: kopjo config.example.php si config.php dhe plotëso të dhënat.');
    }
    return require $file;
}

/** Escape for HTML output */
function e(string $s): string
{
    return htmlspecialchars($s, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
}

function db(array $c): PDO
{
    return new PDO(
        "mysql:host={$c['db_host']};dbname={$c['db_name']};charset=utf8mb4",
        $c['db_user'],
        $c['db_pass'],
        [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION, PDO::ATTR_EMULATE_PREPARES => false]
    );
}

/** Trimmed copy of the four fields */
function contact_clean(array $in): array
{
    $get = fn(string $k) => trim(is_scalar($in[$k] ?? null) ? (string)$in[$k] : '');
    return ['name' => $get('name'), 'email' => $get('email'), 'phone' => $get('phone'), 'message' => $get('message')];
}

/** Returns the fields that are wrong: ['email' => true, ...]. Empty array = valid. */
function contact_validate(array $d): array
{
    $len = fn(string $s) => mb_strlen($s, 'UTF-8');
    $bad = [];
    if ($len($d['name']) < 2 || $len($d['name']) > 100) {
        $bad['name'] = true;
    }
    if (!filter_var($d['email'], FILTER_VALIDATE_EMAIL) || $len($d['email']) > 190) {
        $bad['email'] = true;
    }
    if ($d['phone'] !== '' && !preg_match('/^\+?[0-9 ()\-]{6,25}$/', $d['phone'])) {
        $bad['phone'] = true;
    }
    if ($len($d['message']) < 10 || $len($d['message']) > 2000) {
        $bad['message'] = true;
    }
    return $bad;
}

/**
 * Saves a valid message (and emails Lola if configured).
 * Returns 'ok' or 'rate' (too many from this IP). Throws on a database error.
 */
function contact_store(array $config, array $d, string $lang): string
{
    $pdo = db($config);
    $ipHash = hash('sha256', ($_SERVER['REMOTE_ADDR'] ?? '') . $config['ip_salt']);

    // Rate limit: messages from this IP in the last hour
    $q = $pdo->prepare('SELECT COUNT(*) FROM contact_messages WHERE ip_hash = ? AND created_at > NOW() - INTERVAL 1 HOUR');
    $q->execute([$ipHash]);
    if ((int)$q->fetchColumn() >= (int)$config['rate_limit_per_hour']) {
        return 'rate';
    }

    // Save first, so a failed email never loses a message
    $ins = $pdo->prepare('INSERT INTO contact_messages (name, email, phone, message, language, ip_hash) VALUES (?, ?, ?, ?, ?, ?)');
    $ins->execute([$d['name'], $d['email'], $d['phone'] ?: null, $d['message'], $lang, $ipHash]);
    $id = (int)$pdo->lastInsertId();

    if (!empty($config['notify_to'])) {
        $subject = '=?UTF-8?B?' . base64_encode('Mesazh i ri nga faqja: ' . $d['name']) . '?=';
        $body = "Emri: {$d['name']}\nEmail: {$d['email']}\nTelefoni: " . ($d['phone'] ?: '-') . "\n\n{$d['message']}\n";
        $headers = implode("\r\n", [
            'From: ' . $config['notify_from'],
            'Reply-To: ' . $d['email'],   // already validated, cannot inject headers
            'Content-Type: text/plain; charset=UTF-8',
        ]);
        if (@mail($config['notify_to'], $subject, $body, $headers)) {
            $pdo->prepare('UPDATE contact_messages SET email_sent = 1 WHERE id = ?')->execute([$id]);
        }
    }
    return 'ok';
}
