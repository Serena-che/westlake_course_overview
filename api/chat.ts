import { createHash, randomUUID } from 'node:crypto';
import catalog from '../public/course-catalog.json' with { type: 'json' };
import places from '../public/places.json' with { type: 'json' };

const courseRooms: Record<string, string> = {
  english: 'english', history: 'english', math: 'math', science: 'science', cs: 'csLab',
};
const maxBodyBytes = 65_536;

function findPlace(id: unknown) {
  const direct = places.find(place => place.id === id);
  if (direct) return direct;
  const course = catalog.find(entry => entry.code === id);
  const room = course && places.find(place => place.id === courseRooms[course.department]);
  return room && { ...room, topic: course.overview, teacher: course.teacher };
}

function json(body: object, status = 200, headers?: Record<string, string>) {
  return Response.json(body, { status, headers: { 'Cache-Control': 'no-store', ...headers } });
}

const fail = (status: number, error: string) => json({ error }, status);

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

const reserveRequest = `
redis.call('ZREMRANGEBYSCORE', KEYS[1], '-inf', ARGV[1] - 600000)
if redis.call('ZCARD', KEYS[1]) >= 20 then return 0 end
redis.call('ZADD', KEYS[1], ARGV[1], ARGV[2])
redis.call('PEXPIRE', KEYS[1], 600000)
return 1
`;

async function allowRequest(request: Request) {
  const { UPSTASH_REDIS_REST_URL: url, UPSTASH_REDIS_REST_TOKEN: token, VERCEL_ENV: environment } = process.env;
  if (!url || !token) {
    if (!environment || environment === 'development') return true;
    throw new Error('Rate limiter is not configured');
  }
  const address = request.headers.get('x-vercel-forwarded-for')?.split(',')[0].trim() || 'unknown';
  const ipHash = createHash('sha256').update(address).digest('hex');
  const response = await fetch(url, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(['EVAL', reserveRequest, 1, `chapquest:chat:${environment ?? 'local'}:${ipHash}`, Date.now(), randomUUID()]),
    signal: AbortSignal.timeout(4_000),
  });
  if (!response.ok) throw new Error('Rate limiter request failed');
  const { result } = await response.json();
  if (result !== 0 && result !== 1) throw new Error('Unexpected limiter response');
  return result === 1;
}

const schema = {
  type: 'object',
  additionalProperties: false,
  required: ['answer', 'note', 'points'],
  properties: {
    answer: { type: 'string' },
    note: { type: 'string' },
    points: { type: 'array', items: { type: 'array', items: { type: 'number' } } },
  },
};

export default {
  async fetch(request: Request) {
    if (request.method !== 'POST') {
      return json({ error: 'Send a question using POST.' }, 405, { Allow: 'POST' });
    }
    if (request.headers.get('content-type')?.split(';')[0].trim().toLowerCase() !== 'application/json') {
      return fail(415, 'Send JSON.');
    }

    const reader = request.body?.getReader();
    const decoder = new TextDecoder();
    let text = '';
    let bytes = 0;
    let data: unknown;
    try {
      if (reader) {
        for (;;) {
          const { done, value } = await reader.read();
          if (done) break;
          bytes += value.byteLength;
          if (bytes > maxBodyBytes) {
            await reader.cancel().catch(() => {});
            return fail(413, 'Conversation too long.');
          }
          text += decoder.decode(value, { stream: true });
        }
      }
      data = JSON.parse(text + decoder.decode());
    } catch {
      return fail(400, 'Send a valid JSON conversation.');
    }
    if (!isObject(data)) return fail(400, 'Send a valid JSON conversation.');

    const { role, message, history = [] } = data;
    const place = findPlace(data.place);
    if (!place || (role !== 'host' && role !== 'student') ||
        typeof message !== 'string' || !message.trim() || Buffer.byteLength(message) > 2000) {
      return fail(400, 'Choose a guide and enter a shorter question.');
    }
    if (!Array.isArray(history) || history.length > 6) return fail(400, 'Conversation too long.');

    const input = [];
    for (const turn of history) {
      if (!isObject(turn) || (turn.role !== 'user' && turn.role !== 'assistant') ||
          typeof turn.content !== 'string' || Buffer.byteLength(turn.content) > 10_000) {
        return fail(400, 'Invalid conversation.');
      }
      input.push({ role: turn.role, content: turn.content });
    }
    input.push({ role: 'user', content: message.trim() });

    const key = process.env.OPENAI_API_KEY;
    if (!key) return fail(503, 'The server needs its OpenAI key.');
    try {
      if (!await allowRequest(request)) return fail(429, 'Please try again in a few minutes.');
    } catch {
      return fail(503, 'Chat is busy.');
    }

    const hostIdentity = 'teacher' in place && place.teacher?.name
      ? 'a virtual guide for this stop'
      : `${place.host} (${place.role})`;
    const identity = role === 'host'
      ? hostIdentity
      : 'Sam, a fictional student who explains things in a friendly, peer-to-peer voice';
    const instructions = `You are ${identity} in an illustrative Westlake campus tour for high school students. You are a fictional character. Speak naturally to the visitor in the first person. Match the depth to the question. A quick fact can take a sentence. When someone asks how or why, walk them through the reasoning in everyday language and give a concrete example. Cover each part of a multi-part question. When asked for more detail, build on the last answer. Each reply can span multiple captions; finish your explanation in this turn. Use contractions when natural. Skip headings, bullets, introductions and summaries. Ask a follow-up when it would help the conversation. Do not speak as any real teacher or claim to know their teaching practices, assignments, or opinions. Current stop: ${place.name}. Context: ${place.topic}. Use this context for school facts and acknowledge missing facts. Never invent real people, room locations or schedules. Respond in plain spoken text, and put any whiteboard takeaway in the separate note field. Leave note empty unless teaching something useful. Include a few ordered numeric [x,y] points only when graphing. No personal data requests.`;
    const preferred = process.env.OPENAI_MODEL ?? '';
    const model = /^gpt-4\.1-(mini|nano)(-2025-04-14)?$/.test(preferred) ? preferred : 'gpt-4.1-mini';
    try {
      const response = await fetch('https://api.openai.com/v1/responses', {
        method: 'POST',
        headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model, store: false, instructions, input, max_output_tokens: 900,
          text: { format: { type: 'json_schema', name: 'tour_reply', strict: true, schema } },
        }),
        signal: AbortSignal.timeout(40_000),
      });
      if (response.status === 429) {
        const problem = await response.json().catch(() => null);
        return fail(429, problem?.error?.code === 'insufficient_quota'
          ? 'OpenAI reports insufficient API quota. Check billing and available credits for the project that owns this key.'
          : 'OpenAI rate limit reached. Please retry later.');
      }
      if (response.status === 401 || response.status === 403) {
        return fail(502, 'OpenAI declined the server credentials.');
      }
      if (!response.ok) return fail(502, 'The guide could not reach OpenAI. Please try again.');

      const result = await response.json();
      for (const item of result.output ?? []) {
        for (const part of item.content ?? []) {
          if (part.type !== 'output_text') continue;
          let reply;
          try { reply = JSON.parse(part.text); } catch { continue; }
          if (!isObject(reply) || typeof reply.answer !== 'string' || typeof reply.note !== 'string') continue;
          const points = Array.isArray(reply.points) ? reply.points.slice(0, 30).filter(point =>
            Array.isArray(point) && point.length === 2 &&
            point.every(value => typeof value === 'number' && Math.abs(value) < 1e8)) : [];
          return json({ answer: reply.answer, note: [...reply.note].slice(0, 210).join(''), points });
        }
      }
      return fail(502, 'The guide could not complete that answer. Try a shorter question.');
    } catch {
      return fail(502, 'The guide could not reach OpenAI. Please try again.');
    }
  },
};
