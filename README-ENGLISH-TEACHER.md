# LinguaAI — AI English Teacher

Responsive English-learning app for CEFR A1–C2, with AI tutoring, four-skill practice, exam-focused activities, and local learner progress.

## Project layout

- `public/` — deployable static website and Cloudflare Pages Advanced Mode Worker.
- `public/_worker.js` — Pages Worker entry point.
- `public/index.js` — API implementation (`/api/health`, `/api/teacher`, `/api/chat`, `/api/learning-plan`, `/api/assess`, `/api/diagnostic`).
- `public/app.js`, `public/style.css`, `public/index.html` — frontend.
- `public/config.js` — optional API origin for a separately hosted frontend.
- `0001_learning_records.sql` — starter D1 schema; it is not automatically applied or currently wired into the anonymous app.
- The original Go CLI source is preserved.

## Deploy the complete app to Cloudflare Pages (recommended)

1. Push this repository to GitHub.
2. In Cloudflare Dashboard, create **Workers & Pages → Create → Pages → Connect to Git**.
3. Configure:
   - Framework preset: **None**
   - Build command: leave blank
   - Build output directory: `public`
   - Root directory: repository root
4. In **Settings → Variables and Secrets**, add `OPENAI_API_KEY` as an encrypted **Secret** for Production (and Preview if required).
5. Optionally set `OPENAI_MODEL` as a variable. Default: `gpt-4.1-mini`.
6. Save and deploy the branch.

The API key must never be placed in `public/config.js`, HTML, JavaScript, GitHub Actions logs, or committed files. The learner does not need an API key.

### Local development

Requirements: Node.js 18+.

```bash
npm install
```

Create `.dev.vars` in the repository root:

```dotenv
OPENAI_API_KEY=your_real_key
OPENAI_MODEL=gpt-4.1-mini
```

Then run:

```bash
npm run dev
```

Open the local URL printed by Wrangler. To validate syntax:

```bash
npm run check
```

### Deploy with Wrangler

```bash
npx wrangler pages deploy public
```

Make sure the secret is configured in the Cloudflare Pages project before deploying.

## GitHub Pages

GitHub Pages is static hosting only; it cannot execute the Worker or protect/use a server-side AI secret. You can use GitHub Pages for a static preview, or host the frontend on GitHub Pages while keeping the API on Cloudflare Pages:

1. Deploy the full app to Cloudflare Pages using the steps above.
2. In the GitHub Pages copy, edit `public/config.js` and set:

```js
window.LINGUAAI_API_BASE = "https://YOUR-CLOUDFLARE-PROJECT.pages.dev";
```

3. Publish the `public/` directory using GitHub Pages (for example, GitHub Actions artifact deployment).

The Worker currently permits anonymous cross-origin API calls (`Access-Control-Allow-Origin: *`) because the frontend may be hosted separately. This is suitable for a public demo, not a private multi-user product. Before public production use, add Cloudflare rate limiting/abuse controls and an explicit allowed-origin policy.

## API routes

- `GET /api/health` — reports API availability and whether the server-side key is configured (never returns the key).
- `POST /api/teacher` — compatibility endpoint used by the current frontend for chat, lesson generation, and feedback.
- `POST /api/chat` — structured tutor chat.
- `POST /api/learning-plan` — four-week study plan.
- `POST /api/assess` — formative skill assessment.
- `POST /api/diagnostic` — provisional evidence-based CEFR diagnostic.

AI scores are formative estimates, not official exam results or CEFR certification. Speech recognition in the browser produces a transcript; it does not provide reliable acoustic pronunciation scoring.

## Data and privacy limitations

The current learner profile and practice counters are stored in the current browser's local storage. They do not synchronize between devices or users. The D1 SQL file is only a schema starter and is not connected to the app yet. Do not describe progress as cloud-synced until authentication, database bindings, and data ownership rules have been implemented.

## Troubleshooting

- `/api/health` returns 404: ensure Pages build output is `public` and `public/_worker.js` is present in the deployment.
- `apiKeyConfigured: false`: add `OPENAI_API_KEY` as a Cloudflare Secret to the correct Production/Preview environment.
- `AI provider request failed`: check key validity, model access, API billing, and provider status.
- GitHub Pages UI works but AI does not: configure `LINGUAAI_API_BASE` in `public/config.js` to the Cloudflare Pages origin.
