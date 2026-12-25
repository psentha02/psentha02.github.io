import { useCallback, useEffect, useRef, useState } from 'react';
import { streamReply } from './client.js';
import { offlineAnswer } from './offline.js';

const STORAGE_KEY = 'pravgpt';
const HISTORY_LIMIT = 31; // the Worker trims further

const NOTICES = {
  unavailable: 'The model is unavailable right now, so this is from Praveen’s saved profile.',
  interrupted: 'The answer was cut off.',
  stopped: 'Stopped.',
};

function load() {
  try {
    const saved = JSON.parse(sessionStorage.getItem(STORAGE_KEY));
    return Array.isArray(saved) ? saved : [];
  } catch {
    return []; // storage blocked or corrupt: start a new chat
  }
}

function save(messages) {
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(messages));
  } catch { /* storage blocked: the chat still works, it just won't survive a reload */ }
}

/** Turns a failure into the final state of the assistant message. */
function settle(err, question, content, stopped) {
  if (stopped) return { content, notice: NOTICES.stopped };
  if (err.code === 'rate_limited' || err.code === 'too_long') return { content: '', notice: err.message, retry: true };
  if (content) return { content, notice: NOTICES.interrupted, retry: true };
  return { content: offlineAnswer(question), notice: NOTICES.unavailable, retry: true };
}

export function useChat() {
  const [messages, setMessages] = useState([]);
  const [sending, setSending] = useState(false);
  const abortRef = useRef(null);

  useEffect(() => { setMessages(load()); }, []);
  useEffect(() => { if (!sending && messages.length) save(messages); }, [messages, sending]);

  const run = useCallback(async (history, question) => {
    const controller = new AbortController();
    abortRef.current = controller;
    const base = [...history, { role: 'user', content: question }];
    const show = (reply) => {
      if (abortRef.current === controller) setMessages([...base, { role: 'assistant', content: '', ...reply }]);
    };
    show({ pending: true });
    setSending(true);

    let content = '';
    try {
      const turns = base.filter((m) => m.content).slice(-HISTORY_LIMIT).map(({ role, content: text }) => ({ role, content: text }));
      for await (const text of streamReply(turns, { signal: controller.signal })) {
        content += text;
        show({ content, pending: true });
      }
      show({ content });
    } catch (err) {
      show(settle(err, question, content, controller.signal.aborted));
    } finally {
      if (abortRef.current === controller) {
        abortRef.current = null;
        setSending(false);
      }
    }
  }, []);

  const send = useCallback((text) => {
    const question = text.trim();
    if (question && !abortRef.current) run(messages, question);
  }, [messages, run]);

  const retry = useCallback(() => {
    const question = messages.at(-2)?.content;
    if (question && !abortRef.current) run(messages.slice(0, -2), question);
  }, [messages, run]);

  const stop = useCallback(() => abortRef.current?.abort(), []);

  const reset = useCallback(() => {
    const controller = abortRef.current;
    abortRef.current = null;
    controller?.abort();
    setSending(false);
    setMessages([]);
    save([]);
  }, []);

  return { messages, sending, send, retry, stop, reset };
}
