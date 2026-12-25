import { profile } from '../../content/profile.js';

const projects = profile.projects.map((p) => ({ id: p.slug, label: p.short, href: `/projects/${p.slug}/`, skills: p.stack }));

const jobs = [...new Set(profile.experience.map((e) => e.company))].map((company) => ({
  id: company.toLowerCase(),
  label: company,
  href: '/work/',
  isJob: true,
  skills: profile.experience.filter((e) => e.company === company).flatMap((e) => e.tech),
}));

/** Projects first, then jobs, so a sentence can end "...and my work at Qualcomm". */
export const placesUsing = (skill) => [...projects, ...jobs].filter((place) => place.skills.includes(skill));
