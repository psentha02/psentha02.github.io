// Single source of truth for Praveen's profile.
// The site renders it, the PravGPT Worker builds its knowledge base from it, and the
// site's offline answers read it too. Edit here, then run `npm run build` (site) and
// `npm run deploy:worker` (agent).
//
// `**text**` in highlights marks the phrase to emphasise.

import { projects } from './projects.js';

export const profile = {
  name: 'Praveen Sentha',
  role: 'Infrastructure & AI Engineer',
  titles: ['AI Engineer', 'Infrastructure Architect', 'Problem Solver', 'Sports Enthusiast'],
  positioning: 'Building AI agents that replace manual infrastructure workflows in production environments.',
  location: 'San Diego, CA',
  citizenship: 'U.S. Citizen',
  siteUrl: 'https://psentha02.github.io',
  resume: '/Praveen_Sentha_Resume.pdf',

  contact: {
    email: 'praveen.sentha@gmail.com',
    phone: '(925) 366-0766',
    linkedin: 'linkedin.com/in/praveen-sentha',
    github: 'github.com/psentha02',
  },

  about: {
    paragraphs: [
      "Hey, I'm Praveen. I'm a software engineer on Qualcomm's virtual infrastructure services team, from the Bay Area, currently based in San Diego. Aside from Cloud Infrastructure, my interests include Agentic AI, MLOps, Cybersecurity, and Forward Deployed Engineering. I'm passionate about growing relationships, learning new skills, and delivering solutions that make a real impact in various fields.",
      "When I'm not automating systems or building agents, I'm an athlete, food enthusiast, and traveller.",
    ],
    currently: [
      'Building AI agents and internal tooling to manage infrastructure at Qualcomm',
      'Studying AI and ML theory in Georgia Tech’s online M.S. in Computer Science',
    ],
    interests: ['Distributed Systems', 'LLM Agents & RAG', 'Forward Deployed Engineering', 'Cloud Infrastructure', 'Observability', 'Prediction Markets', 'MLOps', 'Algorithmic Trading', 'Cybersecurity'],
  },

  education: [
    { school: 'Georgia Institute of Technology', degree: 'M.S. Computer Science, Artificial Intelligence', dates: 'Jan 2026 – Present' },
    { school: 'Purdue University', degree: 'B.S. Data Science, Certificate in Entrepreneurship & Innovation', dates: 'Aug 2020 – Dec 2023' },
  ],

  honors: ['Eagle Scout', 'Varsity Tennis Captain', 'Azure Fundamentals certified'],

  metrics: [
    { value: 'Weeks to days', label: 'from server arrival to handover, with Waypoint' },
    { value: '~10 min', label: 'from VM request to “VM ready”, down from about 1 hour' },
    { value: '~90%', label: 'less time to insight in root cause analysis' },
    { value: '100K+ rows', label: 'of telemetry ingested every 30 minutes' },
  ],

  experience: [
    {
      id: 'qualcomm',
      company: 'Qualcomm',
      title: 'Software Engineer, Infrastructure',
      location: 'San Diego, CA',
      dates: 'Feb 2024 – Present',
      tech: ['React', 'FastAPI', 'Python', 'PowerShell', 'SQL', 'MS SQL Server', 'LangGraph', 'LangChain', 'Claude', 'FAISS', 'Text-to-SQL', 'Azure', 'Azure DevOps', 'Azure Local', 'Hyper-V', 'VMware ESXi', 'Grafana', 'CyberArk PAM', 'Cloud PCs', 'VDI'],
      highlights: [
        '**Built Waypoint, an AI-powered procurement platform** that gives internal stakeholders full visibility into server orders, from procurement to production rollout. It pairs a LangGraph ReAct agent (order lookup, Confluence docs, ServiceNow integration, cost estimation) with executive dashboards.',
        '**Developed a self-service VM portal** with live deployment status and visibility into underutilized compute and storage. It triggers Azure DevOps pipelines, and a LangGraph ReAct agent guides users through deployments, day-2 operations, and ticket escalation.',
        '**Drove director-level Hyper-V and Azure Local capacity and migration decisions** with an end-to-end observability pipeline: PowerShell and Python collectors on Azure DevOps ingest 100K+ rows every 30 minutes into a structured SQL data model, surfaced through Grafana dashboards and alerts.',
        '**Cut time-to-insight for root cause analysis by ~90%** by developing a LangChain + Anthropic LLM + FAISS natural-language text-to-SQL agent with a core semantic layer designed for infrastructure.',
        '**Led CyberArk PAM onboarding for ESXi hosts**, enabling automated password vaulting and rotation while safely excluding protected environments.',
        '**Mentored a summer intern** from scoping through delivery, designing the architecture and guiding them to complete a capacity-control project for Qualcomm’s virtual desktop environment. It ran on production machines.',
        'Supported Cloud PC environment operations by enabling scalable provisioning and image management.',
      ],
    },
    {
      id: 'qualcomm-intern',
      company: 'Qualcomm',
      title: 'Software Engineering Intern, Infrastructure',
      location: 'San Diego, CA',
      dates: 'May 2023 – Aug 2023',
      tech: [],
      highlights: [
        '**Developed a showback notification framework** with query views and visuals tailored for director-level use, to reduce company-wide virtualization costs.',
      ],
    },
    {
      id: 'stryker',
      company: 'Stryker',
      title: 'Software Design Engineering Intern',
      location: 'San Jose, CA',
      dates: 'May 2022 – Aug 2022',
      tech: ['MS SQL Server'],
      highlights: [
        '**Improved display monitor testing efficiency by 70%** with a C# GUI application, using Microsoft SQL Server to store performance data.',
      ],
    },
  ],

  projects,

  skills: {
    'AI': ['LangChain', 'LangGraph', 'Claude', 'Claude Code', 'Vector Databases', 'FAISS', 'Text-to-SQL', 'RAG', 'Langfuse', 'Prompt Engineering', 'Cursor'],
    'Languages & Frameworks': ['Python', 'PowerShell', 'Bash', 'SQL', 'TypeScript', 'JavaScript', 'Node.js', 'React', 'FastAPI', 'Java', 'Go'],
    'Cloud & DevOps': ['Kubernetes', 'Docker', 'Azure', 'AWS', 'Azure DevOps', 'Git', 'Terraform'],
    'Data & Observability': ['Grafana', 'Prometheus', 'MS SQL Server', 'PostgreSQL', 'InfluxDB', 'Databricks', 'Redis', 'Neo4j', 'MongoDB', 'Kibana'],
    'Infrastructure': ['VMware ESXi', 'vCenter', 'Hyper-V', 'SCVMM', 'Azure Local', 'VDI', 'Cloud PCs', 'Out-of-Band Management', 'CyberArk PAM', 'Active Directory', 'Entra ID', 'Networking Fundamentals'],
  },

  // Answers the site does not show but recruiters ask for.
  faq: [
    { q: 'Is Praveen open to new opportunities?', a: 'Yes, he is open to conversations about AI/ML infrastructure, MLOps, LLM platform engineering, and AI application engineering. Email is the best way to reach him.' },
    { q: 'Does he need visa sponsorship?', a: 'No. He is a U.S. Citizen.' },
    { q: 'Where is he based, and would he relocate?', a: 'San Diego, CA. He is open to discussing relocation or remote work for the right opportunity.' },
    { q: 'How much experience does he have?', a: 'Full-time at Qualcomm since February 2024, after internships at Qualcomm (2023) and Stryker (2022).' },
    { q: 'What sets him apart?', a: 'He builds AI agents and internal platforms that replace manual infrastructure workflows, and he operates them in production.' },
  ],

  starters: [
    'What does Praveen do at Qualcomm?',
    'What is Waypoint?',
    "What's his tech stack?",
    'Is he open to new opportunities?',
    'Tell me about the Agent Workflow Runner',
  ],
};

export const findProject = (slug) => profile.projects.find((p) => p.slug === slug);

export const stripMarks = (text) => text.replace(/\*\*/g, '');
