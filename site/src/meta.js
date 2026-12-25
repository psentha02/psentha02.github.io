import { findProject, profile } from '../../content/profile.js';
import { parsePath } from '../../shared/routes.js';

const { name, role } = profile;

const PAGES = {
  home: { title: `${name} | ${role}`, description: `${name} builds AI agents and internal platforms for infrastructure at Qualcomm. See projects and experience, or ask PravGPT a question.` },
  about: { title: `About | ${name}`, description: `${name}: software engineer at Qualcomm in San Diego, Georgia Tech M.S. student in AI, Purdue data science graduate.` },
  work: { title: `Work | ${name}`, description: 'AI-powered procurement tracking, self-service VMs, and virtualization observability at Qualcomm.' },
  projects: { title: `Projects | ${name}`, description: profile.projects.map((p) => p.name).join(', ') },
  contact: { title: `Contact | ${name}`, description: `Email, LinkedIn, GitHub, and resume for ${name}.` },
  chat: { title: `Ask PravGPT | ${name}`, description: `Ask an AI assistant about ${name}’s work, or paste a job description to see how he fits.` },
  notFound: { title: `Page not found | ${name}`, description: 'This page does not exist.' },
};

export function pageMeta(path) {
  const { page, slug } = parsePath(path);
  const project = slug && findProject(slug);
  return project ? { title: `${project.name} | ${name}`, description: `${project.tagline}. ${project.outcomes[0]}` } : PAGES[page];
}
