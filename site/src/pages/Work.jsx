import { profile } from '../../../content/profile.js';
import { Marked } from '../components/Marked.jsx';
import { Icon } from '../components/icons.jsx';

export const Work = () => (
  <>
    <div className="head-row">
      <h1>Work</h1>
      <a className="button" href={profile.resume} download><Icon name="download" size={17} />Download resume</a>
    </div>
    <dl className="metrics">{profile.metrics.map((m) => <div key={m.label}><dt>{m.label}</dt><dd>{m.value}</dd></div>)}</dl>
    <ol className="timeline">
      {profile.experience.map((e) => (
        <li key={e.id}>
          <div className="job-head"><span className="company">{e.company}</span><span>{e.dates}</span></div>
          <h2>{e.title}</h2>
          <p className="place">{e.location}</p>
          <ul className="dots">{e.highlights.map((h) => <li key={h}><Marked text={h} /></li>)}</ul>
        </li>
      ))}
    </ol>
  </>
);
