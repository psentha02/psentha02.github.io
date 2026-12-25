import { Fragment, useState } from 'react';
import { profile } from '../../../content/profile.js';
import { Link } from '../router.jsx';
import { placesUsing } from '../skills.js';

function Evidence({ skill }) {
  const places = placesUsing(skill);
  if (!places.length) return <p className="evidence" aria-live="polite"><strong>{skill}</strong> is in my toolkit, but not part of the work shown on this site.</p>;
  return (
    <p className="evidence" aria-live="polite">
      <strong>{skill}</strong> shows up in {places.map((h, i) => (
        <Fragment key={h.id}>{i > 0 && (i === places.length - 1 ? ' and ' : ', ')}{h.isJob && 'my work at '}<Link href={h.href}>{h.label}</Link></Fragment>
      ))}.
    </p>
  );
}

export function SkillMap() {
  const [skill, setSkill] = useState('Claude');
  return (
    <div className="skillmap">
      <Evidence skill={skill} />
      <div className="chips">
        {Object.entries(profile.skills).map(([group, names]) => (
          <div key={group}>
            <h3>{group}</h3>
            <ul>{names.map((n) => (
              <li key={n}><button type="button" className="chip" aria-pressed={skill === n} data-used={placesUsing(n).length > 0 || undefined} onClick={() => setSkill(n)}>{n}</button></li>
            ))}</ul>
          </div>
        ))}
      </div>
    </div>
  );
}
