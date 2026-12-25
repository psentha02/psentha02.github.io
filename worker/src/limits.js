import { RATE_LIMIT, REPLY_CACHE } from './config.js';

// Module-level state lives as long as the isolate. It is a best-effort second layer:
// the CHAT_LIMITER binding does the per-location enforcement.
const hits = new Map();
const replies = new Map();

function overWindow(ip, now) {
  const entry = hits.get(ip);
  if (!entry || now - entry.start > RATE_LIMIT.windowMs) {
    if (hits.size >= RATE_LIMIT.maxTrackedIps) hits.delete(hits.keys().next().value);
    hits.delete(ip);
    hits.set(ip, { count: 1, start: now });
    return false;
  }
  hits.set(ip, { ...entry, count: entry.count + 1 });
  return entry.count >= RATE_LIMIT.max;
}

export async function isRateLimited(ip, env, now = Date.now()) {
  if (overWindow(ip, now)) return true;
  if (!env.CHAT_LIMITER) return false;
  const { success } = await env.CHAT_LIMITER.limit({ key: ip });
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
