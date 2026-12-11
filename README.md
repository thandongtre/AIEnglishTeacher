# AI English Teacher — Mr. Tran (Final learning-system build)

A Cloudflare Workers + static-assets English tutor for Vietnamese learners, designed around CEFR A1–C2 and the four skills. This build extends the supplied Phase 2 project rather than replacing its identity or deployment model.

## What is included

- **Four-skill teaching:** level-adapted Listening, Speaking, Reading and Writing lessons, plus Conversation, Role-play, Vocabulary, Quiz and Placement modes.
- **Formative skill assessment:** separate rubrics and evidence limits for each skill. The app explicitly avoids claiming to score acoustic pronunciation from a speech-to-text transcript.
- **CEFR diagnostic:** evaluates submitted samples per skill; skills without direct evidence remain `insufficient_evidence`. Results are estimates, never certificates.
- **Personalized four-week plan:** balances all four skills and distinguishes practice counts from proficiency evidence.
- **Personal error book:** captures corrections from assessment and displays them locally; with D1 configured, server-side error records are saved too.
- **Spaced retrieval cards:** create learner-owned sentence/phrase cards and schedule local reviews using a simple SM-2-inspired interval progression. The API also supports D1 review cards.
- **Local-first progress:** existing practice counts, notes, review cards and locally displayed error book remain in browser storage. D1 is optional for server-side assessment/error/review persistence.
- **Accessible responsive UI:** keyboard-friendly controls, status messages and mobile layout.

## Architecture

- `src/index.js` — Worker API, OpenAI Responses API integration, input validation and optional D1 persistence.
- `public/` — static application.
- `migrations/0001_learning_records.sql` — D1 tables for assessment attempts, error book and spaced-review cards.
- `docs/teaching-framework.md` — teaching principles and CEFR approach.

## Requirements

- Cloudflare account and a Workers project.
- OpenAI API key with access to the configured Responses API model.
- Optional: Cloudflare D1 database for server-side records.
- Node.js and npm for local development/deployment.

## Local development

```bash
npm install
cp .dev.vars.example .dev.vars
# Put your key in .dev.vars; never commit it.
npm run dev
```

`.dev.vars.example` is a template. Add `OPENAI_API_KEY` and optionally `OPENAI_MODEL` to `.dev.vars` locally.

## Deploy without D1

1. Add `OPENAI_API_KEY` as a Worker secret:
   ```bash
   npx wrangler secret put OPENAI_API_KEY
   ```
2. Optionally set a model variable in `wrangler.jsonc` or the Cloudflare dashboard (`OPENAI_MODEL`). The default is `gpt-4.1-mini`.
3. Deploy:
   ```bash
   npm run deploy
   ```

The app works without D1. Progress, saved notes, local error book and review cards stay in the learner's browser and do not sync across devices.

## Enable D1 persistence (recommended for a managed classroom)

1. Create a D1 database:
   ```bash
   npx wrangler d1 create mr-tran-learning
   ```
2. Copy the returned `database_id` into `wrangler.jsonc` under the `d1_databases` property:
   ```jsonc
   "d1_databases": [
     { "binding": "DB", "database_name": "mr-tran-learning", "database_id": "YOUR_DATABASE_ID" }
   ]
   ```
   Keep the existing `assets` and other settings. Do not use the placeholder literally.
3. Apply the schema to the remote database:
   ```bash
   npx wrangler d1 migrations apply mr-tran-learning --remote
   ```
   For local development, use `--local` instead.
4. Deploy again:
   ```bash
   npm run deploy
   ```
5. Check `/api/health`; `databaseConfigured` should be `true`.

D1 currently stores assessment attempts, error-book entries and review cards. Existing local browser progress and notes are not automatically migrated to D1.

## API overview

- `GET /api/health` — service, skill, level and optional database status.
- `POST /api/chat` — tutor conversation/lesson.
- `POST /api/learning-plan` — four-week plan.
- `POST /api/assess` — formative assessment for one skill; may save attempt and extracted errors when `DB` and a valid opaque `studentId` are supplied.
- `POST /api/diagnostic` — evidence-based multi-skill provisional diagnostic.
- `GET /api/error-book?studentId=...` — retrieve server-side error-book entries.
- `GET|POST /api/review` — retrieve due cards / add a card.
- `POST /api/review/grade` — update a D1 card's review interval.

## Privacy and production-readiness notes

- Never put an API key in browser JavaScript, HTML, source control or a chat message. Store it as a Worker secret.
- The browser uses a random opaque learner ID, not a name or email. It is a pseudonymous identifier, not authentication.
- **This build does not include accounts, login, classroom roles, parental controls, consent management, or per-student authorization.** Do not expose a shared D1 instance to a public classroom as a production student-record system until authentication and authorization are added.
- Do not submit real names, contact details, school IDs, sensitive information or private documents as learning samples. Explain to learners what text is sent to the AI provider.
- Apply Cloudflare rate limiting/WAF and an appropriate privacy notice before public launch. Monitor API usage and configure spending limits with the provider.
- Speech recognition and speech synthesis are browser capabilities and vary by browser, operating system and language. Recognition transcripts can be inaccurate. The app does not claim acoustic pronunciation scoring.
- AI-generated content and assessments can be wrong. Teacher review is recommended for high-stakes placement, grading or progression decisions.
- A CEFR estimate from short samples is not an official Cambridge, IELTS, TOEFL or CEFR certification.

## Quality checks

Run:
```bash
node --check src/index.js
node --check public/app.js
```

Then test `/api/health`, each lesson mode, assessment with each skill, diagnostic with partial and full evidence, and both local-only and D1-enabled deployments. Confirm API errors display clearly when the key is missing or provider requests fail.

## Open-source inspiration

The design direction draws on publicly described patterns from projects such as [AI Language Tutor](https://github.com/CamiloCortesM/ai-language-tutor), [FreeLingo](https://github.com/ArtCC/freelingo), [Sotto](https://github.com/affromero/Sotto), [Realtime English Tutor](https://github.com/AyaSareej/Realtime-English-Tutor), and [EchoMentor](https://github.com/anticipate218/EchoMentor): CEFR curricula, evidence-based diagnostics, learner memory, retrieval practice, error notebooks, and voice-aware limits. This project is an independent implementation; it does not copy their source code. Review each repository's license before reusing any of its code or assets.
