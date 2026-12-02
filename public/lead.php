<?php
declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');

function respond(int $status, array $body): void
{
    http_response_code($status);
    echo json_encode($body, JSON_UNESCAPED_UNICODE);
    exit;
}

function clean($value, int $max): string
{
    $text = trim(strip_tags((string) $value));
    $text = preg_replace('/[\x00-\x1F\x7F]/u', ' ', $text) ?? '';
    $text = trim($text);
    if (function_exists('mb_substr')) {
        return mb_substr($text, 0, $max);
    }
    return substr($text, 0, $max);
}

function logLine(string $message): void
{
    $dir = '/var/lib/reglamit';
    if (!is_dir($dir)) {
        return;
    }
    file_put_contents($dir . '/lead.log', date('c') . ' ' . $message . "\n", FILE_APPEND | LOCK_EX);
}

function rateOk(string $ip): bool
{
    $dir = '/var/lib/reglamit';
    if (!is_dir($dir)) {
        return true;
    }
    $file = $dir . '/lead-hits.json';
    $fh = fopen($file, 'c+');
    if ($fh === false) {
        return true;
    }
    flock($fh, LOCK_EX);
    $raw = stream_get_contents($fh);
    $all = json_decode($raw ?: '{}', true);
    if (!is_array($all)) {
        $all = [];
    }
    $now = time();
    $recent = array_values(array_filter($all[$ip] ?? [], static function ($ts) use ($now) {
        return is_int($ts) && $ts > $now - 600;
    }));
    $allowed = count($recent) < 5;
    if ($allowed) {
        $recent[] = $now;
    }
    $all[$ip] = $recent;
    if (count($all) > 1000) {
        $all = [$ip => $recent];
    }
    rewind($fh);
    ftruncate($fh, 0);
    fwrite($fh, json_encode($all));
    fflush($fh);
    flock($fh, LOCK_UN);
    fclose($fh);
    return $allowed;
}

function phoneNorm(string $digits): string
{
    if (strlen($digits) === 11 && ($digits[0] === '7' || $digits[0] === '8')) {
        return '+7' . substr($digits, 1);
    }
    if (strlen($digits) === 10) {
        return '+7' . $digits;
    }
    return '+' . $digits;
}

function b24(string $hook, string $method, array $params)
{
    $url = rtrim($hook, '/') . '/' . $method . '.json';
    $ch = curl_init($url);
    curl_setopt_array($ch, [
        CURLOPT_POST => true,
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_TIMEOUT => 15,
        CURLOPT_HTTPHEADER => ['Content-Type: application/json'],
        CURLOPT_POSTFIELDS => json_encode($params, JSON_UNESCAPED_UNICODE),
    ]);
    $raw = curl_exec($ch);
    curl_close($ch);
    $body = json_decode((string) $raw, true);
    if (!is_array($body) || isset($body['error'])) {
        $desc = is_array($body) ? (($body['error'] ?? '') . ' ' . ($body['error_description'] ?? '')) : 'empty';
        throw new RuntimeException(trim($method . ' ' . $desc));
    }
    return $body['result'];
}

function sendBitrix(string $hook, string $name, string $phone, string $email, string $company, string $title, string $text, array $data): bool
{
    $dup = b24($hook, 'crm.duplicate.findbycomm', [
        'type' => 'PHONE',
        'values' => [$phone],
        'entity_type' => 'CONTACT',
    ]);
    $contactId = is_array($dup) && !empty($dup['CONTACT'][0]) ? $dup['CONTACT'][0] : null;
    if (!$contactId) {
        $fields = [
            'NAME' => $name,
            'PHONE' => [['VALUE' => $phone, 'VALUE_TYPE' => 'WORK']],
            'SOURCE_ID' => 'WEB',
            'SOURCE_DESCRIPTION' => 'Сайт reglamit.ru',
        ];
        if ($email !== '') {
            $fields['EMAIL'] = [['VALUE' => $email, 'VALUE_TYPE' => 'WORK']];
        }
        if ($company !== '') {
            $fields['COMMENTS'] = 'Компания: ' . $company;
        }
        $contactId = b24($hook, 'crm.contact.add', ['fields' => $fields]);
    }
    $dealId = b24($hook, 'crm.deal.add', [
        'fields' => [
            'TITLE' => $title,
            'CATEGORY_ID' => 0,
            'STAGE_ID' => 'NEW',
            'SOURCE_ID' => 'WEB',
            'SOURCE_DESCRIPTION' => 'Сайт reglamit.ru',
            'CONTACT_ID' => $contactId,
            'COMMENTS' => nl2br($text, false),
            'UTM_SOURCE' => clean($data['utm_source'] ?? '', 120),
            'UTM_MEDIUM' => clean($data['utm_medium'] ?? '', 120),
            'UTM_CAMPAIGN' => clean($data['utm_campaign'] ?? '', 120),
            'UTM_CONTENT' => clean($data['utm_content'] ?? '', 120),
            'UTM_TERM' => clean($data['utm_term'] ?? '', 120),
        ],
        'params' => ['REGISTER_SONET_EVENT' => 'Y'],
    ]);
    logLine('bitrix deal ' . (string) $dealId);
    return true;
}

function smtpRead($fp): string
{
    $data = '';
    while (($line = fgets($fp, 515)) !== false) {
        $data .= $line;
        if (isset($line[3]) && $line[3] === ' ') {
            break;
        }
    }
    return $data;
}

function smtpExpect($fp, string $code): void
{
    $data = smtpRead($fp);
    if (strpos($data, $code) !== 0) {
        throw new RuntimeException('smtp ' . trim($data));
    }
}

function smtpCmd($fp, string $cmd, string $code): void
{
    fwrite($fp, $cmd . "\r\n");
    smtpExpect($fp, $code);
}

function sendSmtp(array $config, string $subject, string $name, string $phone, string $text): bool
{
    $host = (string) ($config['smtp_host'] ?? 'smtp.yandex.ru');
    $port = (int) ($config['smtp_port'] ?? 465);
    $user = (string) ($config['smtp_user'] ?? '');
    $pass = (string) ($config['smtp_pass'] ?? '');
    $to = (string) ($config['mail_to'] ?? $user);
    if ($user === '' || $pass === '' || $to === '') {
        return false;
    }
    $fp = stream_socket_client('ssl://' . $host . ':' . $port, $errno, $errstr, 15);
    if ($fp === false) {
        throw new RuntimeException('smtp connect ' . $errstr);
    }
    stream_set_timeout($fp, 15);
    smtpExpect($fp, '220');
    smtpCmd($fp, 'EHLO reglamit.ru', '250');
    smtpCmd($fp, 'AUTH LOGIN', '334');
    smtpCmd($fp, base64_encode($user), '334');
    smtpCmd($fp, base64_encode($pass), '235');
    smtpCmd($fp, 'MAIL FROM:<' . $user . '>', '250');
    smtpCmd($fp, 'RCPT TO:<' . $to . '>', '250');
    smtpCmd($fp, 'DATA', '354');
    $body = "Имя: {$name}\nТелефон: {$phone}\n\n{$text}\n";
    $body = str_replace(["\r\n", "\r"], "\n", $body);
    $body = preg_replace('/(^|\n)\./', '$1..', $body) ?? $body;
    $message = implode("\r\n", [
        'From: ReglamIT <' . $user . '>',
        'To: <' . $to . '>',
        'Subject: =?UTF-8?B?' . base64_encode($subject) . '?=',
        'MIME-Version: 1.0',
        'Content-Type: text/plain; charset=UTF-8',
        'Content-Transfer-Encoding: 8bit',
        '',
        str_replace("\n", "\r\n", $body),
        '.',
    ]);
    fwrite($fp, $message . "\r\n");
    smtpExpect($fp, '250');
    smtpCmd($fp, 'QUIT', '221');
    fclose($fp);
    return true;
}

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    respond(405, ['ok' => false, 'error' => 'method']);
}

$origin = (string) ($_SERVER['HTTP_ORIGIN'] ?? '');
if ($origin !== '' && $origin !== 'https://reglamit.ru') {
    respond(403, ['ok' => false, 'error' => 'origin']);
}

$raw = file_get_contents('php://input');
if ($raw === false || strlen($raw) > 32768) {
    respond(400, ['ok' => false, 'error' => 'json']);
}
$data = json_decode($raw, true);
if (!is_array($data)) {
    respond(400, ['ok' => false, 'error' => 'json']);
}
if (!empty($data['website'])) {
    respond(200, ['ok' => true]);
}

$name = clean($data['name'] ?? '', 80);
$digits = preg_replace('/\D/', '', clean($data['phone'] ?? '', 40)) ?? '';
$consent = !empty($data['consent']) || !empty($data['consent_at']);
if ($name === '' || strlen($digits) < 10 || !$consent) {
    respond(422, ['ok' => false, 'error' => 'fields']);
}

$ip = (string) ($_SERVER['HTTP_X_FORWARDED_FOR'] ?? $_SERVER['REMOTE_ADDR'] ?? 'local');
$ip = trim(explode(',', $ip)[0]);
if (!rateOk($ip)) {
    respond(429, ['ok' => false, 'error' => 'rate']);
}

$configFile = '/etc/reglamit/lead-config.php';
if (!is_file($configFile)) {
    respond(500, ['ok' => false, 'error' => 'delivery']);
}
$config = require $configFile;
if (!is_array($config) || empty($config['webhook'])) {
    respond(500, ['ok' => false, 'error' => 'delivery']);
}

$phone = phoneNorm($digits);
$company = clean($data['company'] ?? '', 120);
$topic = clean($data['topic'] ?? '', 200);
$title = clean($data['title'] ?? '', 300);
$email = clean($data['email'] ?? '', 120);
$comment = clean($data['comment'] ?? '', 1000);
$page = clean($data['page'] ?? '', 300);
$pageUrl = clean($data['page_url'] ?? '', 500);
$lines = array_values(array_filter([
    $title !== '' ? 'Решение: ' . $title : '',
    $topic !== '' ? 'Задача: ' . $topic : '',
    clean($data['situation'] ?? '', 40) !== '' ? 'Ситуация: ' . clean($data['situation'] ?? '', 40) : '',
    clean($data['industry'] ?? '', 40) !== '' ? 'Отрасль: ' . clean($data['industry'] ?? '', 40) : '',
    clean($data['industry_other'] ?? '', 80) !== '' ? 'Своя отрасль: ' . clean($data['industry_other'] ?? '', 80) : '',
    clean($data['process'] ?? '', 40) !== '' ? 'Процесс: ' . clean($data['process'] ?? '', 40) : '',
    $company !== '' ? 'Компания: ' . $company : '',
    clean($data['contact'] ?? '', 40) !== '' ? 'Как связаться: ' . clean($data['contact'] ?? '', 40) : '',
    $email !== '' ? 'E-mail: ' . $email : '',
    $comment !== '' ? 'Комментарий: ' . $comment : '',
    clean($data['share_url'] ?? '', 500) !== '' ? 'Ссылка: ' . clean($data['share_url'] ?? '', 500) : '',
    clean($data['from'] ?? '', 80) !== '' ? 'Точка входа: ' . clean($data['from'] ?? '', 80) : '',
    $page !== '' ? 'Страница: ' . $page : '',
    $pageUrl !== '' ? 'Адрес: ' . $pageUrl : '',
], static function ($line) {
    return $line !== '';
}));
$text = implode("\n", $lines);
$dealTitle = 'Сайт reglamit.ru — ' . ($title !== '' ? $title : ($topic !== '' ? $topic : $name));
$dealTitle = clean($dealTitle, 200);

$sent = false;
try {
    $sent = sendBitrix((string) $config['webhook'], $name, $phone, $email, $company, $dealTitle, $text, $data);
} catch (Throwable $e) {
    logLine('bitrix ' . $e->getMessage());
}

$mailed = false;
try {
    $mailed = sendSmtp($config, $dealTitle, $name, $phone, $text);
    if ($mailed) {
        logLine('smtp ok');
    }
} catch (Throwable $e) {
    logLine('smtp ' . $e->getMessage());
}

if (!$sent && !$mailed) {
    respond(500, ['ok' => false, 'error' => 'delivery']);
}

respond(200, ['ok' => true]);
