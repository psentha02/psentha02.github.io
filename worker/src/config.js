export const ALLOWED_ORIGINS = [
  'https://psentha02.github.io',
  'http://localhost:8080',
  'http://127.0.0.1:8080',
];

export const GROQ_BASE_URL = 'https://api.groq.com/openai/v1';

// Tried in order. Groq retires models with about two months' notice:
// https://console.groq.com/docs/deprecations — GET /health reports a retired one.
export const MODELS = ['openai/gpt-oss-120b', 'openai/gpt-oss-20b'];

export const MAX_OUTPUT_TOKENS = 1400; // includes the model's hidden reasoning
export const UPSTREAM_TIMEOUT_MS = 8_000;
export const STREAM_IDLE_TIMEOUT_MS = 10_000; // both models timing out stays under the client's 40 s

export const MAX_BODY_BYTES = 64_000;
export const MAX_MESSAGE_CHARS = 6_000; // long enough for a pasted job description
export const MAX_HISTORY_MESSAGES = 12;
export const MAX_HISTORY_CHARS = 10_000;
export const DOCUMENT_CHARS = 1_500; // a user message this long is a pasted document, kept in history

// Every window applies. The daily one stops a single visitor using up Groq's ~100 requests a day.
export const RATE_LIMITS = [
  { max: 20, windowMs: 5 * 60_000 },
  { max: 50, windowMs: 24 * 60 * 60_000 },
];
export const MAX_TRACKED_WINDOWS = 10_000;
export const REPLY_CACHE = { ttlMs: 60 * 60_000, maxEntries: 50 };
export const HEALTH_CACHE_MS = 5 * 60_000;
