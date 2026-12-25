import { readSSE } from '../../shared/sse.js';
import {
  GROQ_BASE_URL, MAX_OUTPUT_TOKENS, MODELS, STREAM_IDLE_TIMEOUT_MS, UPSTREAM_TIMEOUT_MS,
} from './config.js';

export class UpstreamError extends Error {
  constructor(message, { busy = false } = {}) {
    super(message);
    this.busy = busy;
  }
}

const baseUrl = (env) => env.GROQ_BASE_URL || GROQ_BASE_URL;
const auth = (env) => ({ Authorization: `Bearer ${env.GROQ_API_KEY}` });

async function requestModel(model, messages, env, controller) {
  const timer = setTimeout(() => controller.abort(), UPSTREAM_TIMEOUT_MS);
  try {
    return await fetch(`${baseUrl(env)}/chat/completions`, {
      method: 'POST',
      signal: controller.signal,
      headers: { ...auth(env), 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model,
        messages,
        stream: true,
        temperature: 0.3,
        max_completion_tokens: MAX_OUTPUT_TOKENS,
        reasoning_effort: 'low',
        include_reasoning: false,
      }),
    });
  } finally {
    clearTimeout(timer);
  }
}

/** Text deltas from one open response. Throws if the answer is incomplete or the model goes quiet. */
async function* textDeltas(response, controller) {
  let timer;
  let finish = null;
  const arm = () => {
    clearTimeout(timer);
    timer = setTimeout(() => controller.abort(), STREAM_IDLE_TIMEOUT_MS);
  };
  try {
    arm();
    for await (const payload of readSSE(response.body)) {
      arm();
      if (payload === '[DONE]') break;
      const chunk = JSON.parse(payload);
      if (chunk.error) throw new UpstreamError(chunk.error.message || 'stream error');
      const text = chunk.choices?.[0]?.delta?.content;
      if (text) yield text;
      finish = chunk.choices?.[0]?.finish_reason ?? finish;
    }
    if (finish !== 'stop') throw new UpstreamError(`stream ended early (${finish})`);
  } finally {
    clearTimeout(timer);
    controller.abort(); // frees the connection if the visitor left early
  }
}

/**
 * Streams an answer from the first model that produces text.
 * A model that errors, or returns nothing, before its first word is skipped. After the
 * first word a failure is thrown, because the visitor has already seen part of the answer.
 */
export async function* streamAnswer(messages, env) {
  let busy = false;
  for (const model of MODELS) {
    const controller = new AbortController();
    let started = false;
    try {
      const response = await requestModel(model, messages, env, controller);
      if (!response.ok) {
        busy ||= response.status === 429;
        console.error('groq_error', model, response.status, (await response.text()).slice(0, 300));
        continue;
      }
      for await (const text of textDeltas(response, controller)) {
        started = true;
        yield text;
      }
      if (started) return;
      console.error('groq_empty', model);
    } catch (err) {
      console.error('groq_failed', model, err?.message);
      if (started) throw new UpstreamError('The answer was cut off.');
    }
  }
  throw new UpstreamError('No model could answer.', { busy });
}

/** Which configured models Groq still serves. Uses no tokens. */
export async function checkModels(env) {
  const response = await fetch(`${baseUrl(env)}/models`, {
    headers: auth(env),
    signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
  });
  if (!response.ok) throw new UpstreamError(`models endpoint returned ${response.status}`);
  const { data } = await response.json();
  const served = new Set(data.map((m) => m.id));
  return Object.fromEntries(MODELS.map((id) => [id, served.has(id)]));
}
