# psentha02.github.io

Praveen Sentha's portfolio, with PravGPT, an AI agent that answers questions about his work.

**Live site:** https://psentha02.github.io (GitHub Pages, served from `main`)

## Change something

| To change | Edit | Then |
|---|---|---|
| Any fact | `content/profile.js` (jobs, skills, FAQ) or `content/projects.js` | `npm run build`, commit, push, **and** `npm run deploy:worker` |
| Page design or behaviour | `site/src/` | `npm run build`, commit, push |
| How the agent behaves | `worker/src/prompt.js` | `npm run deploy:worker`, then `npm run eval` |
| The agent's models | `worker/src/config.js` | `npm run deploy:worker`, then `npm run eval` |

The site and the agent both read `content/profile.js`, so they cannot disagree once both are deployed.

`index.html`, `404.html`, `about/`, `work/`, `projects/`, `contact/`, `chat/`, `assets/app.*`, `sitemap.xml`, and `robots.txt` are build output. Don't edit them by hand. They are committed because GitHub Pages serves the repo root, and CI fails if they are out of date.

## Commands

```bash
npm install
npm run dev            # rebuilds on change, serves http://localhost:8080
npm test               # unit tests with coverage
npm run build          # writes the static pages
npm run dev:worker     # runs the Worker on http://localhost:8787
npm run deploy:worker  # needs `npx wrangler login` once
npm run eval           # asks the live agent real questions and checks the answers
```

## Layout

```
content/             every fact about Praveen (profile.js, projects.js)
shared/              URL list and stream parser, used by both the site and the Worker
site/                React source, build script, tests
worker/              PravGPT's Cloudflare Worker, tests, evals (see worker/README.md)
assets/              images, plus the built app.js and app.css
langchain_rag/       earlier RAG experiment, not deployed
claude_design/       early design exploration, not deployed
```

## How the site works

`site/build.mjs` bundles the React app with esbuild and prerenders each page to HTML, so pages are readable before any JavaScript runs. React then takes over for navigation and chat. Old `/#/about` style links redirect to the new URLs.

## How PravGPT works

```
Browser → Cloudflare Worker → Groq (gpt-oss-120b, then gpt-oss-20b)
   └── if both fail: answers from content/profile.js in the browser, labelled as such
```

The profile is small enough to send whole with every question, so there is no retrieval step.

`.github/workflows/agent-health.yml` checks the Worker's `/health` every day. It fails when Groq retires a configured model, which is what took the agent down in August 2026.

## Internal work

Qualcomm projects are public descriptions of internal tools. Keep links, server counts, spend, hostnames, and colleague names out of this repo. `npm test` fails on counts and spend, but it cannot read the resume PDF, so check that by hand.
