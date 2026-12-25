import { ALLOWED_ORIGINS, HEALTH_CACHE_MS } from './config.js';
import { UpstreamError, checkModels, streamAnswer } from './groq.js';
import { cacheReply, getCachedReply, isRateLimited } from './limits.js';
import { SYSTEM_PROMPT, datePrompt } from './prompt.js';
import { RequestError, parseChatRequest } from './validate.js';

const corsHeaders = (origin) => ({
  'Access-Control-Allow-Origin': origin,
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
  'Access-Control-Max-Age': '86400',
  Vary: 'Origin',
});

const json = (body, status, headers = {}) => new Response(JSON.stringify(body), {
  status,
  headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', ...headers },
});

const failure = (err) => (err.busy
  ? { status: 429, body: { error: 'busy', message: 'The model is busy. Try again in a minute.' } }
  : { status: 502, body: { error: 'upstream_error', message: 'The model is unavailable right now.' } });

/** Yields the answer, from cache for a repeated opening question. */
async function* answer({ history, question }, env) {
  const isOpening = history.length === 0;
  const cached = isOpening ? getCachedReply(question) : null;
  if (cached) {
    yield cached;
    return;
  }
  const messages = [
    { role: 'system', content: SYSTEM_PROMPT },
    { role: 'system', content: datePrompt() },
    ...history,
    { role: 'user', content: question },
  ];
  let reply = '';
  for await (const text of streamAnswer(messages, env)) {
    reply += text;
    yield text;
  }
  if (isOpening) cacheReply(question, reply);
}

/** Events: {"text"} pieces, then {"done":true} or {"error"}. */
function eventStream(first, rest) {
  const encoder = new TextEncoder();
  const event = (data) => encoder.encode(`data: ${JSON.stringify(data)}\n\n`);
  return new ReadableStream({
    start(controller) {
      controller.enqueue(event({ text: first }));
    },
    async pull(controller) {
      try {
        const { done, value } = await rest.next();
        controller.enqueue(event(done ? { done: true } : { text: value }));
        if (done) controller.close();
      } catch {
        controller.enqueue(event({ error: 'interrupted' })); // logged in groq.js
        controller.close();
      }
    },
    async cancel() {
      await rest.return();
    },
  });
}

async function handleChat(request, env, cors) {
  const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
  if (await isRateLimited(ip, env)) {
    return json({ error: 'rate_limited', message: 'Too many messages. Please try again later.' }, 429, cors);
  }
  const chat = await parseChatRequest(request);
  const pieces = answer(chat, env);
  const first = await pieces.next(); // failures before the first word become a real status code

  if (chat.stream) {
    return new Response(eventStream(first.value, pieces), {
      headers: { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', ...cors },
    });
  }
  let reply = first.value;
  for await (const text of pieces) reply += text;
  return json({ reply }, 200, cors);
}

let health = null;

async function handleHealth(env, now = Date.now()) {
  if (!health || now - health.at > HEALTH_CACHE_MS) {
    try {
      const models = await checkModels(env);
      health = { at: now, ok: Object.values(models).every(Boolean), models };
    } catch (err) {
      console.error('health_failed', err?.message);
      health = { at: now, ok: false, models: null };
    }
  }
  return json({ ok: health.ok, models: health.models }, health.ok ? 200 : 503);
}

export const resetHealth = () => { health = null; };

export default {
  async fetch(request, env) {
    const { pathname } = new URL(request.url);
    if (request.method === 'GET' && pathname === '/health') return handleHealth(env);
    if (pathname !== '/chat') return json({ error: 'not_found' }, 404);

    const origin = request.headers.get('Origin');
    if (!ALLOWED_ORIGINS.includes(origin)) return json({ error: 'forbidden' }, 403);
    const cors = corsHeaders(origin);

    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
    if (request.method !== 'POST') return json({ error: 'method_not_allowed' }, 405, cors);

    try {
      return await handleChat(request, env, cors);
    } catch (err) {
      if (err instanceof RequestError) return json({ error: err.code, message: err.message }, err.status, cors);
      const { status, body } = failure(err);
      if (!(err instanceof UpstreamError)) console.error('chat_failed', err?.message);
      return json(body, status, cors);
    }
  },
};
