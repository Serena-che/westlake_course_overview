<?php
declare(strict_types=1);
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
function fail(int $status, string $message): never {
    http_response_code($status);
    echo json_encode(['error' => $message]);
    exit;
}
if ($_SERVER['REQUEST_METHOD'] !== 'POST') fail(405, 'Send a question using POST.');
if (explode(';', $_SERVER['CONTENT_TYPE'] ?? '')[0] !== 'application/json') fail(415, 'Send JSON.');
$body = file_get_contents('php://input', false, null, 0, 65537);
if (strlen($body) > 65536) fail(413, 'Conversation too long.');
$data = json_decode($body, true);
$places = json_decode(file_get_contents(dirname(__DIR__) . '/places.json'), true);
$place = null;
foreach ($places as $p) if ($p['id'] === ($data['place'] ?? null)) $place = $p;
if (!$place) {
    $catalog = json_decode(file_get_contents(dirname(__DIR__) . '/course-catalog.json'), true);
    $rooms = ['english'=>'english', 'history'=>'english', 'math'=>'math', 'science'=>'science'];
    foreach ($catalog as $course) {
        if ($course['code'] !== ($data['place'] ?? null)) continue;
        foreach ($places as $p) {
            if ($p['id'] !== $rooms[$course['department']]) continue;
            $place = array_replace($p, ['lesson'=>$course['title'], 'topic'=>$course['overview'], 'teacher'=>$course['teacher'] ?? null]);
            break;
        }
        break;
    }
}
$role = $data['role'] ?? '';
$message = $data['message'] ?? null;
if (!$place || !in_array($role, ['host','student'], true) || !is_string($message) || !trim($message) || strlen($message)>2000) fail(400, 'Choose a guide and enter a shorter question.');
$history = $data['history'] ?? [];
if (!is_array($history) || count($history)>6) fail(400,'Conversation too long.');
$input = [];
foreach ($history as $turn) {
    if (!is_array($turn) || !in_array($turn['role'] ?? '', ['user','assistant'],true) || !is_string($turn['content'] ?? null) || strlen($turn['content'])>10000) fail(400,'Invalid conversation.');
    $input[] = ['role'=>$turn['role'], 'content'=>$turn['content']];
}
$input[] = ['role'=>'user','content'=>trim($message)];
$file = dirname(__DIR__, 2) . '/.env';
$config = is_readable($file) ? parse_ini_file($file, false, INI_SCANNER_RAW) : [];
$key = getenv('OPENAI_API_KEY') ?: ($config['OPENAI_API_KEY'] ?? $config['openai_api_key'] ?? '');
if (!$key) fail(503, 'The server needs its OpenAI key.');
// A per-address, rolling window shared across browser sessions on this PHP host.
$path = sys_get_temp_dir() . '/wl-chat-' . hash('sha256', __DIR__ . ($_SERVER['REMOTE_ADDR'] ?? 'local'));
$lock = fopen($path, 'c+');
if (!$lock || !flock($lock, LOCK_EX)) fail(503, 'Chat is busy.');
$times = array_filter(json_decode(stream_get_contents($lock), true) ?: [], fn($t) => $t > time()-600);
if (count($times)>=20) fail(429,'Please try again in a few minutes.');
$times[] = time(); rewind($lock); ftruncate($lock,0); fwrite($lock,json_encode(array_values($times))); fclose($lock);
$identity = 'Sam, a fictional student who explains things in a friendly, peer-to-peer voice';
if ($role === 'host') {
    $identity = isset($place['teacher']['name']) ? 'a virtual guide for this stop' : $place['host'].' ('.$place['role'].')';
}
$instructions = "You are $identity in an illustrative Westlake campus tour for high school students. You are a fictional character. Speak naturally to the visitor in the first person. Match the depth to the question. A quick fact can take a sentence. When someone asks how or why, walk them through the reasoning in everyday language and give a concrete example. Cover each part of a multi-part question. When asked for more detail, build on the last answer. Each reply can span multiple captions; finish your explanation in this turn. Use contractions when natural. Skip headings, bullets, introductions and summaries. Ask a follow-up when it would help the conversation. Do not speak as any real teacher or claim to know their teaching practices, assignments, or opinions. Current stop: {$place['name']}. Context: {$place['topic']}. Use this context for school facts and acknowledge missing facts. Never invent real people, room locations or schedules. Respond in plain spoken text, and put any whiteboard takeaway in the separate note field. Leave note empty unless teaching something useful. Include a few ordered numeric [x,y] points only when graphing. No personal data requests.";
$schema = ['type'=>'object','additionalProperties'=>false,'required'=>['answer','note','points'],'properties'=>[
 'answer'=>['type'=>'string'],'note'=>['type'=>'string'],'points'=>['type'=>'array','items'=>['type'=>'array','items'=>['type'=>'number']]]]];
$preferred = getenv('OPENAI_MODEL') ?: ($config['OPENAI_MODEL'] ?? 'gpt-4.1-mini');
// Dialogue uses the low-latency, non-reasoning models even on a shared PHP host.
$model = preg_match('/^gpt-4\.1-(mini|nano)(-2025-04-14)?$/D', $preferred) ? $preferred : 'gpt-4.1-mini';
$request = ['model'=>$model, 'store'=>false,'instructions'=>$instructions,'input'=>$input,'max_output_tokens'=>900,'text'=>['format'=>['type'=>'json_schema','name'=>'tour_reply','strict'=>true,'schema'=>$schema]]];
$ch = curl_init('https://api.openai.com/v1/responses');
curl_setopt_array($ch,[CURLOPT_POST=>true,CURLOPT_RETURNTRANSFER=>true,CURLOPT_TIMEOUT=>40,CURLOPT_CONNECTTIMEOUT=>8,CURLOPT_HTTPHEADER=>['Content-Type: application/json','Authorization: Bearer '.$key],CURLOPT_POSTFIELDS=>json_encode($request)]);
$raw = curl_exec($ch);
$status = curl_getinfo($ch,CURLINFO_RESPONSE_CODE);
if ($status===429) {
    $problem = json_decode((string)$raw,true)['error']['code'] ?? '';
    fail(429, $problem==='insufficient_quota' ? 'OpenAI reports insufficient API quota. Check billing and available credits for the project that owns this key.' : 'OpenAI rate limit reached. Please retry later.');
}
if ($status!==200) fail(502,match ($status) {401,403=>'OpenAI declined the server credentials.',default=>'The guide could not reach OpenAI. Please try again.'});
$result = json_decode((string)$raw,true);
foreach ($result['output'] ?? [] as $item) foreach ($item['content'] ?? [] as $part) {
    $reply = json_decode($part['text'] ?? '',true);
    if (!is_string($reply['answer'] ?? null) || !is_string($reply['note'] ?? null)) continue;
    $points = array_filter(array_slice($reply['points'] ?? [],0,30),fn($p)=>is_array($p) && count($p)===2 && is_numeric($p[0]) && is_numeric($p[1]) && abs($p[0])<1e8 && abs($p[1])<1e8);
    echo json_encode(['answer'=>$reply['answer'],'note'=>mb_substr($reply['note'],0,210),'points'=>array_values($points)]);exit;
}
fail(502,'The guide could not complete that answer. Try a shorter question.');
