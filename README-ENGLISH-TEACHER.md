# LinguaAI — AI English Teacher

This upgrade adds a responsive English-learning web application to the original Go terminal project. The original AITutor code is preserved; the new web app lives in `public/` and its Cloudflare Pages Function lives in `functions/`.

## Features in this starter

- CEFR A1–C2 learner profile and level-aware teaching prompts.
- Four skills: listening (browser text-to-speech), speaking (browser speech recognition where supported, plus typed fallback), reading and writing.
- AI tutor chat for explanations, conversation role-play, grammar, vocabulary and study help.
- Activity generation and response feedback for all four skills.
- Exam-preparation modes for IELTS, PTE Academic, TOEFL iBT, TOEIC and Cambridge English (A2 Key to C2 Proficiency), plus custom assessment.
- Responsive desktop/mobile UI; local progress/profile storage.
- Cloudflare Pages Function keeps the AI API key on the server; static frontend can be hosted on GitHub Pages, while AI features require the Cloudflare API endpoint.

## Deploy to Cloudflare Pages (recommended)

1. Push this repository to GitHub.
2. In Cloudflare Dashboard, create **Workers & Pages → Create → Pages → Connect to Git** and select this repository.
3. Set the build configuration:
   - Framework preset: **None**
   - Build command: leave empty
   - Build output directory: `public`
   - Root directory: `/` (or the project root if this repository is nested).
4. In Pages → Settings → Variables and Secrets, add:
   - `OPENAI_API_KEY` as an encrypted **Secret** (never commit this key).
   - `OPENAI_MODEL` as a variable, e.g. `gpt-4o-mini` (optional; default is already set).
   - `OPENAI_BASE_URL` as a variable only if using an OpenAI-compatible provider (optional; defaults to OpenAI).
5. Deploy. The Pages Function at `/api/teacher` is deployed automatically from `functions/api/teacher.js`.

For local development, install Wrangler and run:

```bash
npm install -g wrangler
wrangler pages dev public
```

Set secrets/vars for local development using a `.dev.vars` file (do not commit it):

```dotenv
OPENAI_API_KEY=your_key_here
OPENAI_MODEL=gpt-4o-mini
# OPENAI_BASE_URL=https://api.openai.com/v1
```

## GitHub Pages

The frontend can be hosted on GitHub Pages, but GitHub Pages does **not** execute Cloudflare Pages Functions. Therefore the static UI can be previewed there, but AI calls to `/api/teacher` will not work unless you point the frontend at a separately deployed backend. Recommended: use Cloudflare Pages for the full app and GitHub as the source repository.

## Important production work still needed

This is a deployable foundation, not a claim of a fully accredited or psychometrically validated exam platform. Before public/commercial launch, add:

- Authentication, secure learner accounts and server-side progress persistence (Cloudflare D1 is a natural option).
- Rate limiting, abuse prevention, quotas, request logging with privacy controls and cost monitoring.
- A tested curriculum mapped to CEFR Companion Volume descriptors and official exam task specifications; human review of generated materials.
- Real audio uploads and pronunciation assessment. Current speaking uses browser speech recognition where available; it does not provide reliable phoneme-level pronunciation scoring. Current listening uses browser speech synthesis, not licensed native-speaker audio.
- Full exam simulation, timers, question banks, calibrated scoring and validated rubrics. AI feedback is formative and is not an official IELTS/PTE/TOEFL score.
- Accessibility testing, automated tests, analytics consent and privacy/retention policy.

## Project layout

```text
public/
  index.html       # English teacher interface
  style.css
  app.js
functions/
  api/teacher.js   # Server-side AI proxy (Cloudflare Pages Function)
wrangler.toml
internal/          # Original Go terminal AITutor, preserved
```
