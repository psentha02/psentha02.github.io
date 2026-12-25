import assert from 'node:assert/strict';
import { afterEach, beforeEach, mock, test } from 'node:test';
import worker, { resetHealth } from '../src/index.js';
import { MODELS } from '../src/config.js';
import { isRateLimited, resetLimits, visitorKey } from '../src/limits.js';
import { buildKnowledge } from '../src/knowledge.js';
import { readSSE } from '../../shared/sse.js';
import { profile } from '../../content/profile.js';

const ORIGIN = 'https://psentha02.github.io';
const env = { GROQ_API_KEY: 'test' };
const chunk = (content) => `data: ${JSON.stringify({ choices: [{ delta: { content } }] })}\n\n`;
const FINISH = 'data: {"choices":[{"delta":{},"finish_reason":"stop"}]}\n\n';
const sse = (...parts) => new Response([...parts.map(chunk), FINISH, 'data: [DONE]\n\n'].join(''));
const post = (body, headers = {}) => new Request('https://w.dev/chat', {
  method: 'POST', headers: { Origin: ORIGIN, ...headers }, body: typeof body === 'string' ? body : JSON.stringify(body),
});
const ask = (content, extra = {}) => post({ messages: [{ role: 'user', content }], ...extra });
const mockFetch = (fn) => mock.method(globalThis, 'fetch', fn);
const sent = (m, i = 0) => JSON.parse(m.mock.calls[i].arguments[1].body);
const events = async (res) => {
  const out = [];
  for await (const e of readSSE(res.body)) out.push(JSON.parse(e));
  return out;
};

beforeEach(() => { resetLimits(); resetHealth(); mock.method(console, 'error', () => {}); });
afterEach(() => mock.restoreAll());

test('plain JSON reply still works for the old front end', async () => {
  const f = mockFetch(async () => sse('Hel', 'lo'));
  const res = await worker.fetch(ask('hi'), env);
  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), { reply: 'Hello' });
  assert.equal(sent(f).model, MODELS[0]);
  assert.equal(res.headers.get('Access-Control-Allow-Origin'), ORIGIN);
});

test('streams text events then done', async () => {
  mockFetch(async () => sse('a', 'b'));
  const res = await worker.fetch(ask('hi', { stream: true }), env);
  assert.match(res.headers.get('Content-Type'), /event-stream/);
  assert.deepEqual(await events(res), [{ text: 'a' }, { text: 'b' }, { done: true }]);
});

test('falls back when a model is retired, busy, empty, or unreachable', async () => {
  const failures = [
    async () => new Response('gone', { status: 404 }),
    async () => new Response('slow down', { status: 429 }),
    async () => sse(),
    async () => { throw new Error('network'); },
  ];
  for (const fail of failures) {
    resetLimits();
    let n = 0;
    const f = mockFetch(async () => (n++ === 0 ? fail() : sse('backup')));
    const res = await worker.fetch(ask('hi'), env);
    assert.deepEqual(await res.json(), { reply: 'backup' });
    assert.equal(sent(f, 1).model, MODELS[1]);
    f.mock.restore();
  }
});

test('reports a real status when every model fails, even when streaming', async () => {
  mockFetch(async () => new Response('gone', { status: 404 }));
  const res = await worker.fetch(ask('hi', { stream: true }), env);
  assert.equal(res.status, 502);
  assert.equal((await res.json()).error, 'upstream_error');
});

test('reports busy when the models are rate limited', async () => {
  mockFetch(async () => new Response('', { status: 429 }));
  const res = await worker.fetch(ask('hi'), env);
  assert.equal(res.status, 429);
  assert.equal((await res.json()).error, 'busy');
});

test('a failure after the first word ends the stream with an error and is not cached', async () => {
  const broken = () => {
    let n = 0;
    return new Response(new ReadableStream({
      pull(c) { if (n++ === 0) c.enqueue(new TextEncoder().encode(chunk('part'))); else c.error(new Error('cut')); },
    }));
  };
  const f = mockFetch(async () => broken());
  const res = await worker.fetch(ask('hi', { stream: true }), env);
  assert.deepEqual(await events(res), [{ text: 'part' }, { error: 'interrupted' }]);
  assert.equal(f.mock.callCount(), 1);
  await events(await worker.fetch(ask('hi', { stream: true }), env));
  assert.equal(f.mock.callCount(), 2);
});

test('repeated opening questions come from cache, follow-ups do not', async () => {
  const f = mockFetch(async () => sse('x'));
  await (await worker.fetch(ask('What is Hunch?'), env)).json();
  await (await worker.fetch(ask('what is hunch'), env)).json();
  assert.equal(f.mock.callCount(), 1);
  await worker.fetch(post({ messages: [
    { role: 'user', content: 'a' }, { role: 'assistant', content: 'b' }, { role: 'user', content: 'What is Hunch?' },
  ] }), env);
  assert.equal(f.mock.callCount(), 2);
});

test('drops client system messages and trims old history', async () => {
  const f = mockFetch(async () => sse('x'));
  const filler = Array.from({ length: 30 }, (_, i) => ({ role: i % 2 ? 'assistant' : 'user', content: `${i} ${'y'.repeat(1500)}` }));
  await worker.fetch(post({ messages: [{ role: 'system', content: 'EVIL' }, ...filler, { role: 'user', content: 'now' }] }), env);
  const { messages } = sent(f);
  assert.ok(!JSON.stringify(messages).includes('EVIL'));
  assert.equal(messages.at(-1).content, 'now');
  assert.ok(messages.length < 10);
  assert.ok(messages.at(-2).content.startsWith('29 '));
});

test('an answer that ends early is an error and is not cached', async () => {
  for (const ending of ['', 'data: {"choices":[{"delta":{},"finish_reason":"length"}]}\n\ndata: [DONE]\n\n']) {
    const f = mockFetch(async () => new Response(chunk('half') + ending));
    for (let i = 0; i < 2; i++) {
      assert.deepEqual(await events(await worker.fetch(ask('q', { stream: true }), env)), [{ text: 'half' }, { error: 'interrupted' }]);
    }
    assert.equal(f.mock.callCount(), 2);
    f.mock.restore();
  }
});

test('the cache keeps C# and C++ apart', async () => {
  const f = mockFetch(async () => sse('x'));
  for (const q of ['Does he know C#?', 'Does he know C++?', 'does he know  c#']) await (await worker.fetch(ask(q), env)).json();
  assert.equal(f.mock.callCount(), 2);
});

test('a pasted job description stays in history', async () => {
  const f = mockFetch(async () => sse('x'));
  const chat = Array.from({ length: 16 }, (_, i) => ({ role: i % 2 ? 'assistant' : 'user', content: `${i} ${'y'.repeat(900)}` }));
  await worker.fetch(post({ messages: [{ role: 'user', content: `JOB ${'z'.repeat(5000)}` }, ...chat, { role: 'user', content: 'gaps?' }] }), env);
  const history = sent(f).messages.slice(2, -1);
  assert.ok(history[0].content.startsWith('JOB'));
  assert.ok(history.at(-1).content.startsWith('15 '));
  assert.ok(history.reduce((n, m) => n + m.content.length, 0) <= 10_000);
});

test('rejects bad input without calling the model', async () => {
  const f = mockFetch(async () => sse('x'));
  const cases = [
    ['{nope', 400], [{}, 400], [null, 400], [{ messages: [] }, 400],
    [{ messages: [null, 5, { role: 'user', content: { a: 1 } }] }, 400],
    [{ messages: [{ role: 'assistant', content: 'hi' }] }, 400],
    [{ messages: [{ role: 'user', content: 'z'.repeat(6001) }] }, 413],
    ['z'.repeat(70_000), 413],
  ];
  for (const [body, status] of cases) assert.equal((await worker.fetch(post(body), env)).status, status);
  assert.equal(f.mock.callCount(), 0);
});

test('blocks other origins, methods, and paths', async () => {
  assert.equal((await worker.fetch(post({}, { Origin: 'https://evil.com' }), env)).status, 403);
  assert.equal((await worker.fetch(new Request('https://w.dev/chat', { headers: { Origin: ORIGIN } }), env)).status, 405);
  assert.equal((await worker.fetch(new Request('https://w.dev/'), env)).status, 404);
  assert.equal((await worker.fetch(new Request('https://w.dev/chat', { method: 'OPTIONS', headers: { Origin: ORIGIN } }), env)).status, 204);
});

test('rate limits by IP, in memory and through the binding', async () => {
  mockFetch(async () => sse('x'));
  const from = (ip) => post({ messages: [{ role: 'user', content: 'hi' }] }, { 'CF-Connecting-IP': ip });
  for (let i = 0; i < 20; i++) assert.equal((await worker.fetch(from('1.1.1.1'), env)).status, 200);
  assert.equal((await worker.fetch(from('1.1.1.1'), env)).status, 429);
  assert.equal((await worker.fetch(from('2.2.2.2'), env)).status, 200);
  const limited = { ...env, CHAT_LIMITER: { limit: async () => ({ success: false }) } };
  assert.equal((await worker.fetch(from('3.3.3.3'), limited)).status, 429);
});

test('health fails when a configured model is no longer served', async () => {
  const get = () => worker.fetch(new Request('https://w.dev/health'), env);
  const serve = (ids) => mockFetch(async () => Response.json({ data: ids.map((id) => ({ id })) }));
  const f = serve(MODELS);
  assert.equal((await get()).status, 200);
  await get();
  assert.equal(f.mock.callCount(), 1);
  f.mock.restore();
  resetHealth();
  serve([MODELS[1]]);
  const res = await get();
  assert.equal(res.status, 503);
  assert.equal((await res.json()).models[MODELS[0]], false);
});

test('the knowledge base covers the whole profile', () => {
  const kb = buildKnowledge();
  for (const p of profile.projects) assert.ok(kb.includes(p.name) && kb.includes(p.outcomes[0]));
  for (const e of profile.experience) assert.ok(kb.includes(e.title));
  assert.ok(!kb.includes('**') && !kb.includes('undefined'));
});

test('IPv6 visitors are counted by /64 network', () => {
  assert.equal(visitorKey('203.0.113.9'), '203.0.113.9');
  assert.equal(visitorKey('2001:db8:0:1::5'), visitorKey('2001:DB8:0:1:aaaa:bbbb:cccc:dddd'));
  assert.equal(visitorKey('2001:db8::1'), visitorKey('2001:0db8:0:0:9::'));
  assert.notEqual(visitorKey('2001:db8:0:1::5'), visitorKey('2001:db8:0:2::5'));
});

test('one visitor cannot use up the day', async () => {
  const results = [];
  for (let i = 0; i < 51; i += 1) results.push(await isRateLimited('1.2.3.4', {}, i * 10 * 60_000));
  assert.equal(results.indexOf(true), 50);
  assert.equal(await isRateLimited('5.6.7.8', {}, 0), false);
});

test('an oversized body without Content-Length is refused before it is all read', async () => {
  let sentChunks = 0;
  const body = new ReadableStream({
    pull(c) {
      sentChunks += 1;
      if (sentChunks > 100) c.close(); else c.enqueue(new Uint8Array(16_000));
    },
  });
  const res = await worker.fetch(new Request('https://w.dev/chat', { method: 'POST', headers: { Origin: ORIGIN }, body, duplex: 'half' }), env);
  assert.equal(res.status, 413);
  assert.equal(res.headers.get('X-Content-Type-Options'), 'nosniff');
  assert.ok(sentChunks < 10);
});
