<?php
/**
 * Lola Downtown: contact form (PHP + MySQL, optional email).
 *
 * GET  → shows the form
 * POST → validates, saves to MySQL, optionally emails Lola, then redirects (Post/Redirect/Get)
 *
 * Protection: CSRF token, honeypot field, minimum fill time, rate limit per IP (hashed),
 * prepared statements (no SQL injection), htmlspecialchars on every output (no XSS).
 */
declare(strict_types=1);

session_start();

$configFile = __DIR__ . '/config.php';
if (!is_file($configFile)) {
    http_response_code(500);
    exit('Mungon config.php: kopjo config.example.php si config.php dhe plotëso të dhënat.');
}
$config = require $configFile;

// ── Language (sq default, en via ?lang=en) ─────────────────────────────
$lang = (($_GET['lang'] ?? $_POST['lang'] ?? 'sq') === 'en') ? 'en' : 'sq';
$T = [
    'sq' => [
        'title'     => 'Na shkruaj',
        'intro'     => 'Pyetje, ide për një event apo thjesht një përshëndetje. Të përgjigjemi sa më shpejt.',
        'name'      => 'Emri',
        'email'     => 'Email',
        'phone'     => 'Telefoni (opsional)',
        'message'   => 'Mesazhi',
        'send'      => 'Dërgo mesazhin',
        'sent'      => 'Faleminderit! Mesazhi u dërgua. Do të të kthejmë përgjigje sa më shpejt.',
        'e_name'    => 'Shkruaj emrin (2–100 shkronja).',
        'e_email'   => 'Shkruaj një email të vlefshëm.',
        'e_phone'   => 'Numri i telefonit nuk duket i saktë.',
        'e_message' => 'Mesazhi duhet të ketë 10–2000 shkronja.',
        'e_csrf'    => 'Sesioni skadoi. Rifresko faqen dhe provo përsëri.',
        'e_rate'    => 'Ke dërguar shumë mesazhe. Provo përsëri pas pak.',
        'e_server'  => 'Mesazhi nuk u ruajt për shkak të një gabimi në server. Na telefono ose provo më vonë.',
    ],
    'en' => [
        'title'     => 'Write to us',
        'intro'     => 'Questions, an idea for an event or just hello. We will reply as soon as we can.',
        'name'      => 'Name',
        'email'     => 'Email',
        'phone'     => 'Phone (optional)',
        'message'   => 'Message',
        'send'      => 'Send message',
        'sent'      => 'Thank you! Your message was sent. We will get back to you soon.',
        'e_name'    => 'Enter your name (2–100 characters).',
        'e_email'   => 'Enter a valid email address.',
        'e_phone'   => 'That phone number does not look right.',
        'e_message' => 'The message must be 10–2000 characters.',
        'e_csrf'    => 'Your session expired. Refresh the page and try again.',
        'e_rate'    => 'Too many messages. Please try again later.',
        'e_server'  => 'Your message could not be saved because of a server error. Please call us or try later.',
    ],
][$lang];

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

if (empty($_SESSION['csrf'])) {
    $_SESSION['csrf'] = bin2hex(random_bytes(32));
}

$errors = [];
$old = ['name' => '', 'email' => '', 'phone' => '', 'message' => ''];
$sent = isset($_GET['sent']);

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $old = [
        'name'    => trim((string)($_POST['name'] ?? '')),
        'email'   => trim((string)($_POST['email'] ?? '')),
        'phone'   => trim((string)($_POST['phone'] ?? '')),
        'message' => trim((string)($_POST['message'] ?? '')),
    ];

    // 1. CSRF
    if (!hash_equals($_SESSION['csrf'], (string)($_POST['csrf'] ?? ''))) {
        $errors['form'] = $T['e_csrf'];
    }

    // 2. Bots: honeypot filled, or the form sent in under 3 seconds → pretend success, save nothing
    $startedAt = (int)($_POST['started'] ?? 0);
    $isBot = ($_POST['website'] ?? '') !== '' || $startedAt === 0 || (time() - $startedAt) < 3;

    // 3. Validation
    $len = fn(string $s) => mb_strlen($s, 'UTF-8');
    if ($len($old['name']) < 2 || $len($old['name']) > 100) {
        $errors['name'] = $T['e_name'];
    }
    if (!filter_var($old['email'], FILTER_VALIDATE_EMAIL) || $len($old['email']) > 190) {
        $errors['email'] = $T['e_email'];
    }
    if ($old['phone'] !== '' && !preg_match('/^\+?[0-9 ()\-]{6,25}$/', $old['phone'])) {
        $errors['phone'] = $T['e_phone'];
    }
    if ($len($old['message']) < 10 || $len($old['message']) > 2000) {
        $errors['message'] = $T['e_message'];
    }

    if (!$errors && $isBot) {
        header('Location: ?sent=1&lang=' . $lang, true, 303);
        exit;
    }

    if (!$errors) {
        try {
            $pdo = db($config);
            $ipHash = hash('sha256', ($_SERVER['REMOTE_ADDR'] ?? '') . $config['ip_salt']);

            // 4. Rate limit: messages from this IP in the last hour
            $q = $pdo->prepare('SELECT COUNT(*) FROM contact_messages WHERE ip_hash = ? AND created_at > NOW() - INTERVAL 1 HOUR');
            $q->execute([$ipHash]);
            if ((int)$q->fetchColumn() >= (int)$config['rate_limit_per_hour']) {
                $errors['form'] = $T['e_rate'];
            } else {
                // 5. Save first, so a failed email never loses a message
                $ins = $pdo->prepare('INSERT INTO contact_messages (name, email, phone, message, language, ip_hash) VALUES (?, ?, ?, ?, ?, ?)');
                $ins->execute([$old['name'], $old['email'], $old['phone'] ?: null, $old['message'], $lang, $ipHash]);
                $id = (int)$pdo->lastInsertId();

                // 6. Optional email to Lola
                if (!empty($config['notify_to'])) {
                    $subject = '=?UTF-8?B?' . base64_encode('Mesazh i ri nga faqja: ' . $old['name']) . '?=';
                    $body = "Emri: {$old['name']}\nEmail: {$old['email']}\nTelefoni: " . ($old['phone'] ?: '-') . "\n\n{$old['message']}\n";
                    $headers = implode("\r\n", [
                        'From: ' . $config['notify_from'],
                        'Reply-To: ' . $old['email'],   // already validated, cannot inject headers
                        'Content-Type: text/plain; charset=UTF-8',
                    ]);
                    if (@mail($config['notify_to'], $subject, $body, $headers)) {
                        $pdo->prepare('UPDATE contact_messages SET email_sent = 1 WHERE id = ?')->execute([$id]);
                    }
                }

                $_SESSION['csrf'] = bin2hex(random_bytes(32)); // one token per message
                header('Location: ?sent=1&lang=' . $lang, true, 303);
                exit;
            }
        } catch (Throwable $ex) {
            error_log('Lola contact form: ' . $ex->getMessage());
            $errors['form'] = $T['e_server'];
        }
    }
}
?>
<!DOCTYPE html>
<html lang="<?= $lang ?>">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title><?= e($T['title']) ?> · Lola Downtown</title>
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <main class="contact">
    <h1><?= e($T['title']) ?></h1>
    <p class="intro"><?= e($T['intro']) ?></p>

    <?php if ($sent): ?>
      <p class="notice ok" role="status"><?= e($T['sent']) ?></p>
    <?php endif; ?>

    <?php if (!empty($errors['form'])): ?>
      <p class="notice err" role="alert"><?= e($errors['form']) ?></p>
    <?php endif; ?>

    <form method="post" action="?lang=<?= $lang ?>" novalidate>
      <input type="hidden" name="csrf" value="<?= e($_SESSION['csrf']) ?>">
      <input type="hidden" name="started" value="<?= time() ?>">
      <input type="hidden" name="lang" value="<?= $lang ?>">

      <!-- Honeypot: hidden from people, bots fill it in -->
      <div class="hp" aria-hidden="true">
        <label for="website">Website</label>
        <input id="website" name="website" type="text" tabindex="-1" autocomplete="off">
      </div>

      <?php
      $fields = [
          ['name', 'text', 'name', true],
          ['email', 'email', 'email', true],
          ['phone', 'tel', 'tel', false],
      ];
      foreach ($fields as [$f, $type, $auto, $req]): ?>
        <div class="field">
          <label for="<?= $f ?>"><?= e($T[$f]) ?></label>
          <input id="<?= $f ?>" name="<?= $f ?>" type="<?= $type ?>" autocomplete="<?= $auto ?>"
                 value="<?= e($old[$f]) ?>" <?= $req ? 'required' : '' ?>
                 <?= isset($errors[$f]) ? 'aria-invalid="true" aria-describedby="' . $f . '-err"' : '' ?>>
          <?php if (isset($errors[$f])): ?><p class="err-text" id="<?= $f ?>-err"><?= e($errors[$f]) ?></p><?php endif; ?>
        </div>
      <?php endforeach; ?>

      <div class="field">
        <label for="message"><?= e($T['message']) ?></label>
        <textarea id="message" name="message" rows="6" required maxlength="2000"
                  <?= isset($errors['message']) ? 'aria-invalid="true" aria-describedby="message-err"' : '' ?>><?= e($old['message']) ?></textarea>
        <?php if (isset($errors['message'])): ?><p class="err-text" id="message-err"><?= e($errors['message']) ?></p><?php endif; ?>
      </div>

      <button type="submit"><?= e($T['send']) ?></button>
    </form>
  </main>
</body>
</html>
