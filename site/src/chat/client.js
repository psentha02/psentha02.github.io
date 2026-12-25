import { readSSE } from '../../../shared/sse.js';

export const CHAT_ENDPOINT = 'https://pravgpt.pravgpt.workers.dev/chat';
export const MAX_INPUT_CHARS = 6000;
const IDLE_TIMEOUT_MS = 40_000;

export class ChatError extends Error {
  constructor(code, message) {
    super(message);
    this.code = code; // rate_limited | too_long | unavailable | interrupted
  }
}

const CODES = { rate_limited: 'rate_limited', too_long: 'too_long' };

/** Streams reply text. Also understands the Worker's plain JSON reply. */
export async function* streamReply(messages, { signal, endpoint = CHAT_ENDPOINT } = {}) {
  // One controller for both the caller's stop and the idle timer. AbortSignal.any needs Safari 17.4.
  const controller = new AbortController();
  const abort = () => controller.abort();
  if (signal?.aborted) abort();
  signal?.addEventListener('abort', abort);
  let timer = setTimeout(abort, IDLE_TIMEOUT_MS);
  const touch = () => {
    clearTimeout(timer);
    timer = setTimeout(abort, IDLE_TIMEOUT_MS);
  };
  try {
    yield* read(messages, { signal, endpoint, touch, abortSignal: controller.signal });
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener('abort', abort);
  }
}

async function* read(messages, { signal, endpoint, touch, abortSignal }) {
  let response;
  try {
    response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: abortSignal,
      body: JSON.stringify({ messages, stream: true }),
    });
  } catch (err) {
    if (signal?.aborted) throw err;
    throw new ChatError('unavailable', err.message);
  }

  if (!response.ok) {
    const body = await response.json().catch(() => ({})); // a proxy error page is not JSON
    throw new ChatError(CODES[body.error] ?? 'unavailable', body.message ?? `HTTP ${response.status}`);
  }

  if (!response.headers.get('Content-Type')?.includes('event-stream')) {
    const { reply } = await response.json();
    if (!reply) throw new ChatError('unavailable', 'Empty reply');
    yield reply;
    return;
  }

  let finished = false;
  try {
    for await (const payload of readSSE(response.body)) {
      touch();
      const event = JSON.parse(payload);
      if (event.error) break;
      if (event.text) yield event.text;
      if (event.done) finished = true;
    }
  } catch (err) {
    if (signal?.aborted) throw err;
  }
  if (!finished) throw new ChatError('interrupted', 'The answer was cut off.');
}
