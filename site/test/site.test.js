import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import { afterEach, mock, test } from 'node:test';
import { profile } from '../../content/profile.js';
import { legacyHashPath, parsePath, SITE_PATHS } from '../../shared/routes.js';
import { ChatError, streamReply } from '../src/chat/client.js';
import { parseBlocks, parseInline, safeHref, splitFollowUps } from '../src/chat/format.js';
import { offlineAnswer } from '../src/chat/offline.js';
import { placesUsing } from '../src/skills.js';

afterEach(() => mock.restoreAll());
const respond = (body, init) => mock.method(globalThis, 'fetch', async () => new Response(body, init));
const collect = async () => { let out = ''; for await (const t of streamReply([])) out += t; return out; };
const SSE = { headers: { 'Content-Type': 'text/event-stream' } };

test('routes: known, nested, unknown, and old hash URLs', () => {
  assert.deepEqual(parsePath('/'), { page: 'home' });
  assert.deepEqual(parsePath('/about'), { page: 'about' });
  assert.deepEqual(parsePath('/projects/hunch/index.html'), { page: 'projects', slug: 'hunch' });
  assert.deepEqual(parsePath('/projects/nope/'), { page: 'notFound' });
  assert.equal(legacyHashPath('#/about'), '/about/');
  assert.equal(legacyHashPath('#main'), null);
});

test('client reads streamed and plain JSON replies', async () => {
  respond('data: {"text":"Hi "}\n\ndata: {"text":"there"}\n\ndata: {"done":true}\n\n', SSE);
  assert.equal(await collect(), 'Hi there');
  mock.restoreAll();
  respond('{"reply":"old worker"}', { headers: { 'Content-Type': 'application/json' } });
  assert.equal(await collect(), 'old worker');
});

test('client maps failures to codes', async () => {
  const code = async () => { try { await collect(); } catch (e) { assert.ok(e instanceof ChatError); return e.code; } return null; };
  for (const [body, init, expected] of [
    ['{"error":"rate_limited","message":"m"}', { status: 429 }, 'rate_limited'],
    ['{"error":"busy"}', { status: 429 }, 'unavailable'],
    ['<html>', { status: 502 }, 'unavailable'],
    ['data: {"text":"par"}\n\ndata: {"error":"interrupted"}\n\n', SSE, 'interrupted'],
    ['data: {"text":"par"}\n\n', SSE, 'interrupted'],
  ]) { respond(body, init); assert.equal(await code(), expected); mock.restoreAll(); }
  mock.method(globalThis, 'fetch', async () => { throw new TypeError('offline'); });
  assert.equal(await code(), 'unavailable');
});

test('only known destinations become links', () => {
  assert.equal(safeHref('/projects/hunch'), '/projects/hunch/');
  assert.equal(safeHref('https://github.com/psentha02/agent-workflow-runner'), 'https://github.com/psentha02/agent-workflow-runner');
  for (const bad of ['javascript:alert(1)', 'https://evil.com', '//evil.com', 'https://github.com/psentha02evil', '/admin', 'https://github.com/psentha02/../evil/repo', 'https://github.com/psentha02/%2e%2e/evil', 'mailto:x@evil.com']) assert.equal(safeHref(bad), null, bad);
  assert.deepEqual(parseInline('a **b** [c](/work/) [d](https://evil.com)').map((p) => p.type), ['text', 'bold', 'text', 'link', 'text', 'text']);
});

test('blocks: a paragraph running into a list, and loose lists', () => {
  assert.deepEqual(parseBlocks('Intro:\n- a\n\n- b\n\nEnd'), [
    { type: 'para', items: ['Intro:'] }, { type: 'list', items: ['a', 'b'] }, { type: 'para', items: ['End'] },
  ]);
});

test('follow-ups are split out and hidden while streaming', () => {
  assert.deepEqual(splitFollowUps('Body.\n\nNext: One? | Two?'), { body: 'Body.', followUps: ['One?', 'Two?'] });
  assert.equal(splitFollowUps('Body.\nNex').body, 'Body.');
  assert.deepEqual(splitFollowUps('Body.\nNext: One? | Tw'), { body: 'Body.', followUps: ['One?'] });
  assert.equal(splitFollowUps('No follow ups').body, 'No follow ups');
});

test('offline answers cover every starter and project question', () => {
  for (const p of profile.projects) assert.ok(offlineAnswer(p.ask).startsWith(`**${p.name}**`), p.ask);
  assert.match(offlineAnswer('What does Praveen do at Qualcomm?'), /Software Engineer, Infrastructure/);
  assert.match(offlineAnswer('What sets him apart?'), /replace manual infrastructure workflows/);
  assert.match(offlineAnswer('Is he open to new opportunities?'), /open to/);
  assert.match(offlineAnswer('Does he need a visa?'), /U\.S\. Citizen/);
  assert.match(offlineAnswer('What is he studying at Georgia Tech?'), /M\.S\./);
  assert.match(offlineAnswer('Where did he go to school?'), /Purdue/);
  assert.match(offlineAnswer('zzz'), /can’t match/);
  assert.match(offlineAnswer('qualcomm '.repeat(60)), /Comparing a role/);
});

test('every link the offline answers produce is allowed', () => {
  const questions = [...profile.starters, ...profile.projects.map((p) => p.ask), 'projects', 'contact', 'zzz'];
  for (const q of questions) for (const [, href] of offlineAnswer(q).matchAll(/\]\(([^)]+)\)/g)) assert.ok(safeHref(href), href);
});

test('skill evidence matches the profile, projects before jobs', () => {
  const ids = (skill) => placesUsing(skill).map((p) => p.id);
  assert.deepEqual(ids('Claude'), ['text-to-sql-agent', 'incident-triage-agent', 'agent-workflow-runner', 'qualcomm']);
  assert.deepEqual(ids('Langfuse'), ['waypoint']);
  assert.deepEqual(ids('Neo4j'), []);
});

test('profile slugs all have a page', () => {
  for (const p of profile.projects) assert.ok(SITE_PATHS.includes(`/projects/${p.slug}/`));
});

test('internal work never exposes links, counts, or spend', () => {
  for (const p of profile.projects.filter((x) => x.group === 'work')) {
    assert.equal(p.url, undefined, p.slug);
    assert.match(p.kind, /^Internal tool/);
  }
  const root = new URL('../../', import.meta.url);
  const files = readdirSync(root, { recursive: true })
    .map((f) => f.replaceAll('\\', '/'))
    .filter((f) => /\.(js|jsx|mjs|md|html|svg)$/.test(f) && !/(^|\/)(node_modules|test|evals|\.[^/]+)\//.test(f) && f !== 'assets/app.js');
  assert.ok(files.includes('index.html') && files.includes('langchain_rag/kb/bio.md'));
  const restricted = /\$\s?\d[\d.,]*\s?(k|m|b|million|billion)\b|\d[\d,]*\+?\s([\w/-]+\s){0,3}(servers|hosts|clusters|data ?centers)\b/i;
  for (const s of ['$10M+ of server orders', '5,000+ ESXi hosts', '~100 production servers', '400+ monthly net-new hosts']) assert.match(s, restricted);
  for (const f of files) {
    const hit = readFileSync(new URL(f, root), 'utf8').match(restricted);
    assert.equal(hit, null, `${f}: ${hit?.[0]}`);
  }
});

test('every built page has a policy that allows its own inline scripts and no others', () => {
  const root = new URL('../../', import.meta.url);
  for (const file of ['404.html', ...SITE_PATHS.map((p) => `${p.slice(1)}index.html`)]) {
    const html = readFileSync(new URL(file, root), 'utf8');
    const policy = html.match(/http-equiv="Content-Security-Policy" content="([^"]+)"/)?.[1];
    const scripts = policy?.match(/script-src ([^;]+)/)?.[1];
    assert.ok(scripts, file);
    assert.doesNotMatch(scripts, /unsafe/);
    const inline = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => m[1]);
    for (const code of inline) assert.ok(scripts.includes(createHash('sha256').update(code).digest('base64')), file);
  }
});
