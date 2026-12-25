import { useEffect, useState } from 'react';
import { profile } from '../../../content/profile.js';
import { Composer } from '../components/Composer.jsx';
import { Icon, ProjectIcon } from '../components/icons.jsx';
import { Link } from '../router.jsx';

const TITLE_MS = 3200;

function RotatingTitle() {
  const [index, setIndex] = useState(0);
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const id = setInterval(() => setIndex((i) => (i + 1) % profile.titles.length), TITLE_MS);
    return () => clearInterval(id);
  }, []);
  return (
    <p className="title">
      <span className="sr">{profile.role}</span>
      <span aria-hidden="true" key={index}>{profile.titles[index]}</span>
    </p>
  );
}

const Marquee = () => (
  <div className="marquee" aria-hidden="true">
    <div>{[...profile.projects, ...profile.projects].map((p, i) => (
      <span key={i} className={`tile p-${p.slug}`}><ProjectIcon slug={p.slug} />{p.short}</span>
    ))}</div>
  </div>
);

const Bubbles = () => (
  <div className="bubbles" aria-hidden="true">{[0, 1, 2, 3].map((n) => <span key={n}><i /><i /><i /></span>)}</div>
);

const Card = ({ to, icon, title, sub, className = '', children }) => (
  <Link href={to} className={`card ${className}`}>
    {children}
    <div className="card-text"><Icon name={icon} size={26} /><h2>{title}</h2><p>{sub}</p></div>
  </Link>
);

export function Home({ onAsk, sending }) {
  return (
    <>
      <header className="hero">
        <h1>{profile.name}</h1>
        <RotatingTitle />
      </header>
      <section className="cards" aria-label="Sections">
        <Card to="/about/" icon="about" title="About" sub="A bit about myself." className="c-about" />
        <Card to="/work/" icon="work" title="Work" sub="My career." className="c-work" />
        <Card to="/projects/" icon="projects" title="Projects" sub="Recent Developments" className="c-projects"><Marquee /></Card>
        <Card to="/contact/" icon="plane" title="Contact" sub="Email, LinkedIn, GitHub." className="c-contact"><Bubbles /></Card>
      </section>
      <section className="ask" aria-labelledby="ask-title">
        <h2 id="ask-title">Ask PravGPT</h2>
        <ul className="starters" aria-label="Example questions">
          {profile.starters.map((s) => <li key={s}><button type="button" className="pill" disabled={sending} onClick={() => onAsk(s)}>{s}</button></li>)}
        </ul>
        <Composer onSend={onAsk} sending={sending} placeholder="What would you like to know?" />
      </section>
    </>
  );
}
