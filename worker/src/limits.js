import { MAX_TRACKED_WINDOWS, RATE_LIMITS, REPLY_CACHE } from './config.js';

// Module-level state lives as long as the isolate. It is a best-effort second layer:
// the CHAT_LIMITER binding does the per-location enforcement.
const hits = new Map();
const replies = new Map();

/** An IPv6 visitor controls a whole /64, so count that instead of the single address. */
export function visitorKey(ip) {
  if (!ip.includes(':') || ip.includes('.')) return ip;
  const [head, tail] = ip.toLowerCase().split('::');
  const left = head ? head.split(':') : [];
  const right = tail ? tail.split(':') : [];
  const zeros = tail === undefined ? [] : Array(Math.max(0, 8 - left.length - right.length)).fill('0');
  const network = [...left, ...zeros, ...right].slice(0, 4).map((group) => group.replace(/^0+(?=.)/, ''));
  return `${network.join(':')}::/64`;
}

function overWindow(visitor, { max, windowMs }, now) {
  const key = `${windowMs} ${visitor}`;
  const entry = hits.get(key);
  if (!entry || now - entry.start > windowMs) {
    if (hits.size >= MAX_TRACKED_WINDOWS) hits.delete(hits.keys().next().value);
    hits.delete(key);
    hits.set(key, { count: 1, start: now });
    return false;
  }
  hits.set(key, { ...entry, count: entry.count + 1 });
  return entry.count >= max;
}

export async function isRateLimited(ip, env, now = Date.now()) {
  const visitor = visitorKey(ip);
  const over = RATE_LIMITS.map((limit) => overWindow(visitor, limit, now)); // count in every window
  if (over.includes(true)) return true;
  if (!env.CHAT_LIMITER) return false;
  const { success } = await env.CHAT_LIMITER.limit({ key: visitor });
  return !success;
}

const cacheKey = (question) => question.toLowerCase().replace(/\s+/g, ' ').replace(/[\s?.!]+$/, '');

/** Opening questions repeat a lot (the starter buttons), and the free tier is ~100 requests a day. */
export function getCachedReply(question, now = Date.now()) {
  const hit = replies.get(cacheKey(question));
  return hit && now - hit.at < REPLY_CACHE.ttlMs ? hit.reply : null;
}

export function cacheReply(question, reply, now = Date.now()) {
  if (question.length > 200 || !cacheKey(question)) return;
  if (replies.size >= REPLY_CACHE.maxEntries) replies.delete(replies.keys().next().value);
  replies.set(cacheKey(question), { reply, at: now });
}

export function resetLimits() {
  hits.clear();
  replies.clear();
}
