<?php
/**
 * Lola Downtown: JSON endpoint for the contact form on the website (/contact).
 *
 * POST JSON { name, email, phone, message, lang, website, elapsedMs }
 *   200 { ok: true }
 *   422 { ok: false, error: "invalid", fields: ["email", ...] }
 *   429 { ok: false, error: "rate" }
 *   403 { ok: false, error: "origin" }   (request not from an allowed website)
 *   500 { ok: false, error: "server" }
 *
 * Only websites listed in config 'allowed_origins' may call it (CORS + Origin check,
 * which also stops other sites from posting on a visitor's behalf).
 * Bots: honeypot "website" filled or sent in under 3 seconds → answered "ok", nothing saved.
 */
declare(strict_types=1);

require __DIR__ . '/lib.php';
$config = contact_config();

header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');
header('Vary: Origin');

function reply(int $status, array $body): never
{
    http_response_code($status);
    echo json_encode($body, JSON_UNESCAPED_UNICODE);
    exit;
}

$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
$allowed = in_array($origin, $config['allowed_origins'] ?? [], true);
if ($allowed) {
    header('Access-Control-Allow-Origin: ' . $origin);
    header('Access-Control-Allow-Methods: POST, OPTIONS');
    header('Access-Control-Allow-Headers: Content-Type');
    header('Access-Control-Max-Age: 86400');
}

$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
if ($method === 'OPTIONS') {
    http_response_code($allowed ? 204 : 403);
    exit;
}
if ($method !== 'POST') {
    header('Allow: POST, OPTIONS');
    reply(405, ['ok' => false, 'error' => 'method']);
}
if (!$allowed) {
    reply(403, ['ok' => false, 'error' => 'origin']);
}

$raw = file_get_contents('php://input', false, null, 0, 20000) ?: '';
$in = json_decode($raw, true);
if (!is_array($in)) {
    reply(400, ['ok' => false, 'error' => 'invalid', 'fields' => []]);
}

$lang = (($in['lang'] ?? 'sq') === 'en') ? 'en' : 'sq';
$data = contact_clean($in);
$bad = contact_validate($data);
if ($bad) {
    reply(422, ['ok' => false, 'error' => 'invalid', 'fields' => array_keys($bad)]);
}

$elapsed = is_numeric($in['elapsedMs'] ?? null) ? (int)$in['elapsedMs'] : 0;
$isBot = (string)($in['website'] ?? '') !== '' || $elapsed < 3000;
if ($isBot) {
    reply(200, ['ok' => true]);
}

try {
    $result = contact_store($config, $data, $lang);
} catch (Throwable $ex) {
    error_log('Lola contact api: ' . $ex->getMessage());
    reply(500, ['ok' => false, 'error' => 'server']);
}
if ($result === 'rate') {
    reply(429, ['ok' => false, 'error' => 'rate']);
}
reply(200, ['ok' => true]);
