# AI English Teacher — Mr. Tran (Anonymous Edition)

A Cloudflare Workers + static-assets English tutor for Vietnamese learners, designed around CEFR A1–C2 and Listening, Speaking, Reading and Writing. **Learners can start immediately: no sign-up, no login, no account, no email, no password, no OAuth and no learner ID.**

## What is included

- Four-skill teaching plus Conversation, Role-play, Vocabulary, Quiz and Placement modes.
- Formative skill assessment with evidence limits; no unsupported acoustic pronunciation claims.
- CEFR-informed diagnostic and personalized four-week study plan.
- Personal error book, progress dashboard, notes and spaced-retrieval cards.
- Responsive interface for desktop and mobile.

## Anonymous-by-design data handling

- No learner identity is requested, generated or stored. No sign-in or registration flow exists.
- Progress, notes, corrections and review cards are stored in the current browser only. They are not synced to another device and may be lost if browser data is cleared.
- Diagnostic and assessment requests are processed for the current request; the Worker does not save learner records in a database.
- The site operator configures the OpenAI API key as a Cloudflare Worker secret. Learners do not need an API key and never enter one.
- Text submitted for AI lessons and assessment is sent from the Worker to the configured AI provider to generate a response. Avoid entering personal or sensitive information.

## Architecture

- `src/index.js` — Worker API and OpenAI Responses API integration.
- `public/` — static application and Mr. Tran image.
- `docs/teaching-framework.md` — teaching principles and CEFR approach.

## Requirements for the site operator

- Cloudflare account and Workers project.
- OpenAI API key with access to the configured Responses API model.
- Node.js and npm for local development/deployment.

These are deployment requirements for the operator, **not learner registration requirements**.

## Local development

```bash
npm install
cp .dev.vars.example .dev.vars
# Put the operator's API key in .dev.vars; never commit it.
npm run dev
```

`.dev.vars.example` is a template. Add `OPENAI_API_KEY` and optionally `OPENAI_MODEL` to `.dev.vars` locally.

## Deploy

1. Add `OPENAI_API_KEY` as a Worker secret:
   ```bash
   npx wrangler secret put OPENAI_API_KEY
   ```
2. Optionally set `OPENAI_MODEL` in `wrangler.jsonc` or the Cloudflare dashboard. The default is `gpt-4.1-mini`.
3. Deploy:
   ```bash
   npm run deploy
   ```

Once deployed, learners open the public website and start learning immediately. There is no learner login or identity step.

## API overview

- `GET /api/health` — service status, anonymous-mode flag, supported skills and levels.
- `POST /api/chat` — tutor conversation and lessons.
- `POST /api/learning-plan` — personalized four-week plan.
- `POST /api/assess` — formative assessment for one skill; no learner identity or server-side learner record.
- `POST /api/diagnostic` — evidence-based provisional diagnostic; no learner identity or server-side learner record.

## Privacy and quality notes

- Never put the API key in browser JavaScript, HTML, source control or a chat message. Store it as a Worker secret.
- Browser-local learning data belongs to that browser profile. Clearing browser storage removes it; private/incognito sessions may not retain it.
- Speech recognition and speech synthesis are browser capabilities and vary by browser, operating system and language. The app does not claim acoustic pronunciation scoring.
- AI-generated content and assessments can be wrong. CEFR estimates are formative, not official Cambridge, IELTS, TOEFL or CEFR certificates.
- Apply Cloudflare rate limiting/WAF, publish an appropriate privacy notice, monitor API usage and configure spending limits before public launch.

## Quality checks

Run:
```bash
node --check src/index.js
node --check public/app.js
```

Then test `/api/health`, each lesson mode, assessment with each skill, diagnostic with partial and full evidence, and confirm that the learner can start immediately without entering any identity information. Confirm API errors display clearly when the key is missing or provider requests fail.

## Open-source inspiration

The design direction draws on publicly described patterns from projects such as [AI Language Tutor](https://github.com/CamiloCortesM/ai-language-tutor), [FreeLingo](https://github.com/ArtCC/freelingo), [Sotto](https://github.com/affromero/Sotto), [Realtime English Tutor](https://github.com/AyaSareej/Realtime-English-Tutor), and [EchoMentor](https://github.com/anticipate218/EchoMentor): CEFR curricula, evidence-based diagnostics, learner memory, retrieval practice, error notebooks, and voice-aware limits. This project is an independent implementation; it does not copy their source code. Review each repository's license before reusing any of its code or assets.
