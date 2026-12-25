# PravGPT Worker

Cloudflare Worker between the site and Groq. It holds the API key, limits abuse, and streams answers.

## Deploy

From the repo root:

```bash
npx wrangler login                                              # once
npx wrangler secret put GROQ_API_KEY --config worker/wrangler.toml   # once
npm run deploy:worker
curl https://pravgpt.pravgpt.workers.dev/health                 # expect "ok":true
npm run eval
```

## API

**`POST /chat`** with `{ "messages": [{ "role": "user", "content": "..." }], "stream": true }`

- With `stream: true`: server-sent events, `{"text":"..."}` pieces, then `{"done":true}` or `{"error":"interrupted"}`.
- Without it: `{ "reply": "..." }`.
- Errors: `{ "error": code, "message": text }` with status 400, 403, 413, 429, or 502.

**`GET /health`** returns 200 when Groq still serves every configured model, otherwise 503. It uses no tokens.

## When a model is retired

Groq gives about two months' notice at https://console.groq.com/docs/deprecations. Change `MODELS` in `src/config.js`, deploy, and run the evals. Both current models accept `reasoning_effort: "low"`; check that a replacement does too.

## Limits

- Per visitor: 8 messages a minute (Cloudflare binding) and 20 per 5 minutes (in memory, best effort).
- Per message: 6,000 characters. Older history is trimmed to 12 messages and 10,000 characters, but a pasted job description is always kept.
- Groq's free tier allows about 100 requests a day per model. Repeated opening questions are cached for an hour to save some of it.

## Test locally

`npm test` covers the Worker with a mocked Groq. To run it for real, put `GROQ_API_KEY=...` in `worker/.dev.vars` (git-ignored) and run `npm run dev:worker`.
