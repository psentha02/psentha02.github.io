import { useEffect, useRef } from 'react';
import { profile } from '../../../content/profile.js';
import { parseBlocks, parseInline, splitFollowUps } from '../chat/format.js';
import { Composer } from '../components/Composer.jsx';
import { Link } from '../router.jsx';

const Inline = ({ parts }) => parts.map((p, i) => {
  if (p.type === 'bold') return <strong key={i}><Inline parts={p.children} /></strong>;
  if (p.type === 'link') return <Link key={i} href={p.href}>{p.text}</Link>;
  return p.text;
});

const Reply = ({ text }) => parseBlocks(text).map((b, i) => (b.type === 'list'
  ? <ul className="dots" key={i}>{b.items.map((item, j) => <li key={j}><Inline parts={parseInline(item)} /></li>)}</ul>
  : <p key={i}><Inline parts={parseInline(b.items.join(' '))} /></p>));

function Message({ message, isLast, onSend, onRetry }) {
  if (message.role === 'user') return <div className="msg user"><p>{message.content}</p></div>;
  const { body, followUps } = splitFollowUps(message.content);
  return (
    <div className="msg bot">
      {!body && message.pending ? <span className="thinking" role="status"><span className="sr">Thinking</span><i /><i /><i /></span> : <Reply text={body} />}
      {message.notice && <p className="notice">{message.notice} {isLast && message.retry && <button type="button" className="quiet" onClick={onRetry}>Try again</button>}</p>}
      {isLast && !message.pending && followUps.length > 0 && (
        <ul className="starters">{followUps.map((q) => <li key={q}><button type="button" className="pill" onClick={() => onSend(q)}>{q}</button></li>)}</ul>
      )}
    </div>
  );
}

export function Chat({ chat }) {
  const { messages, sending, send, retry, stop, reset } = chat;
  const lastUser = useRef(null);
  const turns = messages.length;

  // Bring each new question to the top so its answer can be read as it arrives.
  useEffect(() => { lastUser.current?.scrollIntoView({ block: 'start' }); }, [turns]);

  return (
    <div className="chat">
      <div className="head-row">
        <h1>Ask PravGPT</h1>
        {turns > 0 && <button type="button" className="button ghost" onClick={reset}>New chat</button>}
      </div>
      {turns === 0 && (
        <>
          <p>An AI assistant that knows my work history and projects. Ask it anything a resume wouldn’t tell you, or paste a job description for an honest read on fit, gaps included.</p>
          <ul className="starters">{profile.starters.map((s) => <li key={s}><button type="button" className="pill" onClick={() => send(s)}>{s}</button></li>)}</ul>
        </>
      )}
      <div className="log" role="log" aria-label="Conversation" aria-busy={sending}>
        {messages.map((m, i) => (
          <div key={i} ref={i === turns - 2 ? lastUser : undefined} className="turn">
            <Message message={m} isLast={i === turns - 1} onSend={send} onRetry={retry} />
          </div>
        ))}
      </div>
      <div className="dock">
        <Composer onSend={send} onStop={stop} sending={sending} placeholder={turns ? 'Ask a follow-up' : undefined} />
        <p className="fine">PravGPT can make mistakes. Check anything important with Praveen.</p>
      </div>
    </div>
  );
}
