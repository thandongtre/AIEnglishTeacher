# LinguaAI — AI English Teacher

This repository contains a responsive AI English-learning web application (CEFR A1–C2) and preserves the original Go-based AITutor CLI source.

## Run and deploy

- **Full AI application (recommended):** [Cloudflare Pages deployment guide](README-ENGLISH-TEACHER.md). Build output: `public/`; configure `OPENAI_API_KEY` as a Cloudflare Secret.
- **Local development:** `npm install`, create `.dev.vars` with your API key, then `npm run dev`.
- **GitHub Pages:** a workflow in `.github/workflows/github-pages.yml` publishes the static frontend. GitHub Pages cannot execute the AI Worker; configure `public/config.js` to point to the deployed Cloudflare Pages API origin.
- **Syntax checks:** `npm run check`.

## Important limitations

The learner profile and practice counters are stored in browser local storage only. The D1 schema in `0001_learning_records.sql` is a starter and is not connected to the app. AI feedback is formative, not an official exam score or CEFR certificate. Browser speech recognition provides text transcription, not acoustic pronunciation scoring.

See [README-ENGLISH-TEACHER.md](README-ENGLISH-TEACHER.md) for deployment, API routes, privacy, and troubleshooting.
