import { useEffect, useState } from 'react';
import { findProject, profile } from '../../../content/profile.js';
import { Lightbox } from '../components/Lightbox.jsx';
import { Tabs } from '../components/Tabs.jsx';
import { WaypointSample } from '../components/WaypointSample.jsx';
import { ProjectIcon } from '../components/icons.jsx';
import { Link } from '../router.jsx';

const { projects } = profile;
const featured = projects.filter((p) => p.featured);
const otherWork = projects.filter((p) => p.group === 'work' && !p.featured);
const personal = projects.filter((p) => p.group === 'personal');

const Banner = ({ project: p }) => (
  <Link href={`/projects/${p.slug}/`} className={`banner p-${p.slug}`}>
    <span className="badge"><ProjectIcon slug={p.slug} /></span>
    <span>
      <strong>{p.name}</strong><span>{p.tagline}</span>
      {p.featured && <span className="highlight">{p.highlight}</span>}
      <small>{p.kind}</small>
      {p.featured && <span className="stack">{p.stack.slice(0, 5).map((s) => <span key={s}>{s}</span>)}</span>}
    </span>
  </Link>
);

const List = ({ items, className = '' }) => (
  <ul className={`project-list ${className}`}>{items.map((p) => <li key={p.slug}><Banner project={p} /></li>)}</ul>
);

const TABS = [
  {
    id: 'work',
    label: 'Work',
    panel: (
      <>
        <p>Internal tools at Qualcomm, shown with simplified diagrams and sample data.</p>
        <List items={featured} className="featured" />
        <List items={otherWork} />
      </>
    ),
  },
  {
    id: 'personal',
    label: 'Personal',
    panel: (
      <>
        <p>Built outside work, with code or a live app you can open.</p>
        <List items={personal} />
      </>
    ),
  },
];

let lastTab = 'work'; // so "All projects" and the back button return to the tab you came from

export function Projects() {
  const [tab, setTab] = useState(lastTab);
  const select = (id) => {
    lastTab = id;
    setTab(id);
  };
  return (
    <>
      <h1>Projects</h1>
      <Tabs label="Project type" tabs={TABS} selected={tab} onSelect={select} />
    </>
  );
}

export function Project({ slug, onAsk, sending }) {
  const p = findProject(slug);
  useEffect(() => { lastTab = p.group; }, [p.group]);
  const next = projects[(projects.indexOf(p) + 1) % projects.length];
  return (
    <article>
      <Link href="/projects/" className="back">← All projects</Link>
      <header className={`banner p-${p.slug}`}>
        <span className="badge"><ProjectIcon slug={p.slug} /></span>
        <span><h1>{p.name}</h1><span>{p.tagline}</span><small>{p.kind}{p.group === 'work' && ' at Qualcomm'}</small></span>
      </header>
      <ul className="outcomes" aria-label="Outcomes">{p.outcomes.map((o) => <li key={o}>{o}</li>)}</ul>
      <h2>{p.flowTitle ?? 'How it flows'}</h2>
      <ol className={`flow of-${p.flow.length}`}>{p.flow.map((step) => <li key={step}>{step}</li>)}</ol>
      <div className="case">
        <div>
          <h2>The problem</h2><p>{p.problem}</p>
          <h2>What I built</h2><ul className="dots">{p.approach.map((a) => <li key={a}>{a}</li>)}</ul>
          {p.decisions && <><h2>Key decisions</h2>{p.decisions.map((d) => <div className="decision" key={d.title}><h3>{d.title}</h3><p>{d.text}</p></div>)}</>}
        </div>
        <aside>
          {p.url && <Link className="button" href={p.url}>{p.url.includes('github.com') ? 'View the code' : 'Open the app'} ↗</Link>}
          <button type="button" className="button ghost" disabled={sending} onClick={() => onAsk(p.ask)}>Ask PravGPT about this</button>
          <h2>Built with</h2>
          <ul className="tags">{p.stack.map((s) => <li key={s}>{s}</li>)}</ul>
        </aside>
      </div>
      {p.slug === 'waypoint' && <WaypointSample />}
      {p.image && <Lightbox {...p.image} caption={p.group === 'work' ? 'Simplified architecture' : 'Architecture'} />}
      <Link href={`/projects/${next.slug}/`} className="next">Next: {next.name} →</Link>
    </article>
  );
}
