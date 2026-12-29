import { profile, stripMarks } from '../../../content/profile.js';

const { contact, experience, projects, education, skills, faq } = profile;
const current = experience[0];
const email = `[${contact.email}](mailto:${contact.email})`;
const faqAnswer = (pattern) => faq.find((f) => pattern.test(f.q)).a;
const firstBullets = (list, n) => list.slice(0, n).map((h) => `- ${h}`).join('\n');

const projectAnswer = (p) => `**${p.name}**: ${p.problem}\n\n${firstBullets(p.approach, 3)}\n\n**Outcome:** ${p.outcomes[0]} [See the project](/projects/${p.slug}/)`;

const projectTopics = {
  waypoint: /waypoint|procure|server order|quote/i,
  'vm-portal': /vm portal|self.?service|virtual machine/i,
  'text-to-sql-agent': /text.?to.?sql|sql agent|natural.language/i,
  'incident-triage-agent': /incident|triage/i,
  'agent-workflow-runner': /workflow runner|agent runner|kubernetes|k8s/i,
  hunch: /hunch|prediction|market/i,
  'observability-platform': /observab|telemetry|pipeline|grafana|dashboard|capacity/i,
  pravgpt: /pravgpt|this (site|chat|bot|agent)|how do you work/i,
};

// First match wins, so specific topics come before broad ones.
const TOPICS = [
  ...projects.map((p) => [projectTopics[p.slug], () => projectAnswer(p)]),
  [/educat|degree|\bschool|georgia|purdue|stud(y|ies)|universit/i, () => education.map((e) => `- **${e.school}:** ${e.degree} (${e.dates})`).join('\n')],
  [/visa|sponsor|citizen|authori[sz]/i, () => faqAnswer(/visa/)],
  [/relocat|remote|where|based|location|\blives?\b/i, () => faqAnswer(/based/)],
  [/open to|opportunit|hiring|available|looking for/i, () => `${faqAnswer(/opportunities/)} Reach him at ${email}.`],
  [/contact|email|phone|reach|linkedin|github/i, () => `Email is best: ${email}. He is also on [LinkedIn](https://${contact.linkedin}) and [GitHub](https://${contact.github}).`],
  [/apart|stand out|unique|why (should|hire)|strength|achievement/i, () => `${faqAnswer(/apart/)}\n\n${firstBullets(current.highlights, 3)}`],
  [/stack|skill|\btech\b|technolog|language|tools?\b/i, () => Object.entries(skills).map(([k, v]) => `- **${k}:** ${v.join(', ')}`).join('\n')],
  [/project|built|portfolio/i, () => projects.map((p) => `- [${p.name}](/projects/${p.slug}/): ${p.tagline}`).join('\n')],
  [/stryker|intern/i, () => experience.slice(1).map((e) => `- **${e.company}** (${e.dates}): ${stripMarks(e.highlights[0])}`).join('\n')],
  [/qualcomm|work|job|\bdo\b|role|experience|career/i, () => `Praveen is an **${current.title}** at **${current.company}** (${current.dates}).\n\n${firstBullets(current.highlights, 4)}\n\n[See all his work](/work/)`],
];

const DEFAULT = `I can’t match that to anything saved. Try asking about his work, projects, or skills, or email Praveen at ${email}.`;

/** Answers from the profile alone, for when no model is reachable. */
export function offlineAnswer(question) {
  // A pasted job description would match topics at random.
  if (question.length > 400) return `Comparing a role needs the model, which is unavailable right now. Email the description to ${email} and Praveen can answer directly.`;
  const topic = TOPICS.find(([pattern]) => pattern.test(question));
  return topic ? topic[1]() : DEFAULT;
}
