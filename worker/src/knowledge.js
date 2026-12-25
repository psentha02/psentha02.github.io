import { profile, stripMarks } from '../../content/profile.js';

const bullets = (items) => items.map((item) => `- ${stripMarks(item)}`).join('\n');

const job = (e) => `### ${e.company}: ${e.title}\n${e.location} | ${e.dates}\n${bullets(e.highlights)}`;

const project = (p) => [
  `### ${p.name} (${p.group === 'work' ? 'Qualcomm work' : 'Personal project'}. ${p.kind})`,
  p.tagline,
  `Page: /projects/${p.slug}/${p.url ? ` | Link: ${p.url}` : ''}`,
  `Problem: ${p.problem}`,
  `How it works:\n${bullets(p.approach)}`,
  ...(p.decisions ? [`Key decisions:\n${bullets(p.decisions.map((d) => `${d.title}: ${d.text}`))}`] : []),
  `Outcomes:\n${bullets(p.outcomes)}`,
  `Stack: ${p.stack.join(', ')}`,
].join('\n');

/** Renders the profile as the text the model reads. Deterministic, so Groq can cache the prefix. */
export function buildKnowledge(p = profile) {
  return [
    `# ${p.name}, ${p.role}\n${p.location} | ${p.citizenship}`,
    `## In his own words\n${p.positioning}\n${p.about.paragraphs.join('\n')}`,
    `## Currently\n${bullets(p.about.currently)}`,
    `## Contact\nEmail: ${p.contact.email}\nPhone: ${p.contact.phone}\nLinkedIn: https://${p.contact.linkedin}\nGitHub: https://${p.contact.github}`,
    `## Work experience\n${p.experience.map(job).join('\n\n')}`,
    `## Projects\n${p.projects.map(project).join('\n\n')}`,
    `## Skills he lists\n${Object.entries(p.skills).map(([k, v]) => `${k}: ${v.join(', ')}`).join('\n')}`,
    `## Education\n${p.education.map((e) => `- ${e.degree}, ${e.school}, ${e.dates}`).join('\n')}`,
    `## Honors\n${p.honors.join(', ')}`,
    `## Interests\n${p.about.interests.join(', ')}`,
    `## Common questions\n${p.faq.map((f) => `Q: ${f.q}\nA: ${f.a}`).join('\n')}`,
  ].join('\n\n');
}
