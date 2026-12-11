# AI English Teacher — Mr. Tran Edition

A Cloudflare Workers + Static Assets English-teaching app powered by the OpenAI Responses API. This version expands the original chat tutor into a CEFR-adaptive learning studio for all four skills.

## Learning modes

- **Listening:** generates a level-appropriate listening script and comprehension questions. The browser can read the teacher's response aloud using speech synthesis.
- **Speaking:** supports microphone speech-to-text in browsers that implement the Web Speech Recognition API, plus typed practice and transcript-based feedback.
- **Reading:** generates an original CEFR-levelled passage and comprehension questions.
- **Writing:** provides corrections, Vietnamese explanations, a natural alternative and formative CEFR-informed feedback.
- **Conversation, role-play, vocabulary, quiz/review and placement check.**
- **CEFR A1–C2** adaptation, daily goal setting and a lightweight local activity summary.

## Important capability boundaries

- Listening audio is browser text-to-speech of generated text, not a professionally recorded audio library.
- Speaking input depends on browser speech-recognition support and microphone permission. Recognition quality varies by browser, device and accent.
- The app does **not** perform acoustic pronunciation scoring, phoneme-level analysis, live interruption handling, or a real-time voice call.
- Placement results are formative estimates, not official CEFR certificates or exam scores.
- Progress is stored in the current browser's localStorage only. There are no user accounts, cross-device sync, database, teacher dashboard or server-side student records in this starter.

## Requirements

- A GitHub account and a Cloudflare account.
- An OpenAI API key with API billing/credits enabled. A ChatGPT subscription does not automatically include API usage.
- Node.js 20+ for local development (optional if deploying from the Cloudflare dashboard).

## Deploy from GitHub using Cloudflare dashboard

1. Create a private GitHub repository named `ai-english-tutor`.
2. Upload the **contents** of this project folder to the repository root (not the ZIP as the only file).
3. In Cloudflare Dashboard, open **Workers & Pages** and choose **Create application** / **Import a repository**.
4. Connect GitHub and authorize the repository.
5. Configure it as a Workers application using `wrangler.jsonc`. If a build command is requested, use `npm install`.
6. In Worker settings, add secrets:
   - `OPENAI_API_KEY` = your private OpenAI API key
   - `OPENAI_MODEL` = `gpt-4.1-mini` (optional; this is the default)
7. Redeploy after adding secrets if needed.
8. Open the assigned `workers.dev` URL and test the four skills. Use HTTPS for microphone permissions in production.

## Local development

```bash
npm install
cp .dev.vars.example .dev.vars
# Edit .dev.vars and add your own API key.
npm run dev
```

Open the local URL printed by Wrangler, usually `http://localhost:8787`.

To deploy from a terminal:

```bash
npx wrangler login
npm run deploy
```

## Security and production checklist

- Never commit `.dev.vars`, real API keys, passwords or private credentials.
- Keep API keys in Cloudflare Worker secrets, never in browser JavaScript.
- Before public launch, add authentication, per-user quotas, rate limiting, abuse protection, privacy notices, retention controls, monitoring and cost controls.
- Consider a dedicated audio pipeline (speech-to-text, text-to-speech and acoustic pronunciation evaluation) if true voice tutoring is required.
- Add a database and per-learner records before describing the activity summary as a complete progress-tracking system.

## Design research and inspiration

The implementation uses general product and pedagogy ideas observed in public repositories; it does not copy their source code or assets:

- `CamiloCortesM/ai-language-tutor`: CEFR curriculum, placement, balanced practice, spaced review and learner memory patterns.
- `ThakuraAnki/English_Learning_Agents`: specialist-agent separation, adaptive CEFR trajectories and placement/daily planning concepts.
- `shakedzy/companion`: combining text, speech-to-text, text-to-speech and correction in a language tutor.
- `AyaSareej/Realtime-English-Tutor`: explicit separation of speech recognition, language model and speech synthesis in a voice workflow.
- `anticipate218/EchoMentor`: daily tasks, error review and skill-progress reporting concepts.

See `docs/teaching-framework.md` for the teaching cycle and skill/level design. Verify the license and dependencies of any external project before reusing its code; this project currently uses its own implementation.
