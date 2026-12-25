import { useEffect, useRef, useState } from 'react';
import { MAX_INPUT_CHARS } from '../chat/client.js';
import { Icon } from './icons.jsx';

const JOB_PREFIX = 'How well does Praveen fit this role?\n\n';

export function Composer({ onSend, onStop, sending, placeholder = 'Ask about Praveen, or paste a job description' }) {
  const [text, setText] = useState('');
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    el.style.height = 'auto';
    el.style.height = `${el.scrollHeight}px`; // CSS max-height caps it
  }, [text]);

  const submit = (e) => {
    e?.preventDefault();
    if (!text.trim() || sending) return;
    onSend(text);
    setText('');
  };
  const onKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) submit(e);
  };
  const startJob = () => {
    setText((t) => (t.startsWith(JOB_PREFIX) ? t : JOB_PREFIX + t));
    ref.current.focus();
  };

  return (
    <form className="composer" onSubmit={submit}>
      <label className="sr" htmlFor="question">Your question for PravGPT</label>
      <textarea id="question" ref={ref} rows={1} value={text} maxLength={MAX_INPUT_CHARS} placeholder={placeholder}
        onChange={(e) => setText(e.target.value)} onKeyDown={onKeyDown} />
      <div className="composer-row">
        <button type="button" className="quiet" onClick={startJob}>Check fit for a role</button>
        {sending && onStop
          ? <button type="button" className="send" onClick={onStop} aria-label="Stop"><Icon name="stop" size={18} /></button>
          : <button type="submit" className="send" disabled={!text.trim() || sending} aria-label="Send"><Icon name="send" size={18} /></button>}
      </div>
    </form>
  );
}
