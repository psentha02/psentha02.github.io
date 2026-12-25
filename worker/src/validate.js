import {
  DOCUMENT_CHARS, MAX_BODY_BYTES, MAX_HISTORY_CHARS, MAX_HISTORY_MESSAGES, MAX_MESSAGE_CHARS,
} from './config.js';

export class RequestError extends Error {
  constructor(status, code, message) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

const isTurn = (m) => (m?.role === 'user' || m?.role === 'assistant')
  && typeof m.content === 'string' && m.content.trim() !== '';

/** Newest turns first until the budget runs out, always keeping the latest pasted document. */
function trimHistory(turns) {
  const doc = turns.findLastIndex((t) => t.role === 'user' && t.content.length >= DOCUMENT_CHARS);
  if (doc === -1) return newestWithin(turns, MAX_HISTORY_CHARS);
  const pinned = { role: 'user', content: turns[doc].content.slice(0, MAX_MESSAGE_CHARS) };
  const recent = newestWithin(turns.slice(doc + 1), MAX_HISTORY_CHARS - pinned.content.length);
  const before = recent.length === turns.length - doc - 1
    ? newestWithin(turns.slice(0, doc), MAX_HISTORY_CHARS - pinned.content.length - sizeOf(recent))
    : [];
  return [...before, pinned, ...recent];
}

const sizeOf = (turns) => turns.reduce((n, t) => n + t.content.length, 0);

function newestWithin(turns, budget) {
  const { kept } = turns.slice(-MAX_HISTORY_MESSAGES).reduceRight(
    (acc, turn) => {
      const size = acc.size + turn.content.length;
      if (acc.full || size > budget) return { ...acc, full: true };
      return { kept: [turn, ...acc.kept], size, full: false };
    },
    { kept: [], size: 0, full: false },
  );
  return kept;
}

/** Stops reading at the limit, since Content-Length can be missing. */
async function readBody(request) {
  const decoder = new TextDecoder();
  let size = 0;
  let text = '';
  for await (const bytes of request.body ?? []) {
    size += bytes.byteLength;
    if (size > MAX_BODY_BYTES) throw new RequestError(413, 'too_long', 'That message is too long.');
    text += decoder.decode(bytes, { stream: true });
  }
  return text + decoder.decode();
}

/** Returns { history, question, stream }. Client-supplied system messages are dropped. */
export async function parseChatRequest(request) {
  const raw = await readBody(request);

  let body;
  try {
    body = JSON.parse(raw);
  } catch {
    throw new RequestError(400, 'bad_request', 'Invalid JSON.');
  }
  if (!Array.isArray(body?.messages)) throw new RequestError(400, 'bad_request', 'messages array required.');

  const turns = body.messages.filter(isTurn).map(({ role, content }) => ({ role, content: content.trim() }));
  const last = turns.at(-1);
  if (last?.role !== 'user') throw new RequestError(400, 'bad_request', 'The last message must be from the user.');
  if (last.content.length > MAX_MESSAGE_CHARS) {
    throw new RequestError(413, 'too_long', `Please keep messages under ${MAX_MESSAGE_CHARS} characters.`);
  }
  return { history: trimHistory(turns.slice(0, -1)), question: last.content, stream: body.stream === true };
}
