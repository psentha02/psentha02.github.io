import { profile } from '../../../content/profile.js';
import { SkillMap } from '../components/SkillMap.jsx';

const DETAILS = [
  ['Location', profile.location],
  ['Citizenship', profile.citizenship],
  ['Honors', profile.honors.join(', ')],
];

export const About = () => (
  <>
    <div className="intro">
      <img src="/assets/praveen.jpg" alt="Praveen Sentha" width="180" height="180" />
      <div>
        <h1>About me</h1>
        <p className="positioning">{profile.positioning}</p>
        {profile.about.paragraphs.map((p) => <p key={p}>{p}</p>)}
      </div>
    </div>
    <h2>Right now</h2>
    <ul className="dots">{profile.about.currently.map((c) => <li key={c}>{c}</li>)}</ul>
    <h2>Education</h2>
    {profile.education.map((e) => (
      <div className="school" key={e.school}><h3>{e.school}</h3><span>{e.dates}</span><p>{e.degree}</p></div>
    ))}
    <h2>Details</h2>
    <dl className="details">{DETAILS.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
    <h2>Interests</h2>
    <p>{profile.about.interests.join(', ')}.</p>
    <h2>Tech stack</h2>
    <p>Select a skill to see where I’ve used it.</p>
    <SkillMap />
  </>
);
