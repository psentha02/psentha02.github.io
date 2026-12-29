const PATHS = {
  home: <><path d="M3 11 12 4l9 7" /><path d="M5 10v10h14V10" /></>,
  about: <><circle cx="12" cy="8" r="4" /><path d="M4 21c0-4.4 3.6-8 8-8s8 3.6 8 8" /></>,
  projects: <path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7z" />,
  work: <><rect x="3" y="7" width="18" height="13" rx="2" /><path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2" /></>,
  contact: <><rect x="2" y="4" width="20" height="16" rx="2" /><path d="m2 7 10 7 10-7" /></>,
  plane: <path d="m3 11 18-8-8 18-2-8-8-2z" />,
  chat: <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />,
  send: <path d="M12 20V4m-7 7 7-7 7 7" />,
  stop: <rect x="7" y="7" width="10" height="10" rx="1.5" fill="currentColor" />,
  download: <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3" />,
  linkedin: <><rect x="2" y="2" width="20" height="20" rx="4" /><path d="M7 10v7M7 7v.01M12 10v7m0-4a3 3 0 0 1 6 0v4" /></>,
  github: <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22" />,
  phone: <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 12a19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 3.6 1.27h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.91 8.91a16 16 0 0 0 6.08 6.08l.91-.91a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z" />,
};

export const Icon = ({ name, size = 20 }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{PATHS[name]}</svg>
);

const PROJECT_PATHS = {
  hunch: <><circle cx="22" cy="22" r="11" /><path d="m16 22 3-5 5 9 4-7" /></>,
  'text-to-sql-agent': <><ellipse cx="22" cy="13" rx="11" ry="4.5" /><path d="M11 13v9c0 2.5 4.9 4.5 11 4.5S33 24.5 33 22v-9" /><path d="M11 22v9c0 2.5 4.9 4.5 11 4.5S33 33.5 33 31v-9" opacity=".65" /></>,
  waypoint: <><path d="M22 38s12-10.5 12-20a12 12 0 0 0-24 0c0 9.5 12 20 12 20z" /><path d="m17 18 4 4 7-8" /></>,
  'vm-portal': <><rect x="6" y="8" width="32" height="22" rx="3" /><path d="M16 37h12m-6-7v7" /><path d="M22 14v10m-5-5h10" /></>,
  'observability-platform': <><path d="m6 32 6-10 7 5 8-14 6 6 5-9" /><path d="M6 37h32" opacity=".4" /></>,
  'incident-triage-agent': <><path d="M19.4 9.5 6.6 31.5A3 3 0 0 0 9.2 36h25.6a3 3 0 0 0 2.6-4.5L24.6 9.5a3 3 0 0 0-5.2 0z" /><path d="M22 17v8m0 5v.01" /></>,
  'agent-workflow-runner': <><circle cx="22" cy="22" r="5" /><circle cx="22" cy="8" r="3.5" /><circle cx="35" cy="29" r="3.5" /><circle cx="9" cy="29" r="3.5" /><path d="M22 17v-5.5m4.3 12.8 5.4 2.8m-14-2.8-5.4 2.8" opacity=".7" /></>,
  pravgpt: <><path d="M36 26a4 4 0 0 1-4 4H16l-8 7V12a4 4 0 0 1 4-4h20a4 4 0 0 1 4 4z" /><path d="M22 13.5 23.7 18l4.3 1.5-4.3 1.5L22 25.5 20.3 21 16 19.5l4.3-1.5z" /></>,
};

export const ProjectIcon = ({ slug, size = 44 }) => (
  <svg viewBox="0 0 44 44" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{PROJECT_PATHS[slug]}</svg>
);
