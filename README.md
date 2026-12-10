# AI English Tutor — Mr. Tran Edition

Cloudflare Workers + Static Assets + OpenAI Responses API. This is the Cloudflare-native starter project for the AI English tutor.

## Included in this version

- Responsive English tutor web interface.
- Teacher portrait supplied by the project owner (`public/images/mr-tran.jpg`).
- Five teaching modes: conversation, writing correction, role-play, vocabulary, and quiz.
- CEFR levels A1–C2.
- Backend proxy on Cloudflare Workers; the OpenAI API key is never placed in browser JavaScript.
- Health endpoint: `/api/health`.

## Requirements

- A GitHub account and a Cloudflare account.
- An OpenAI API key with API billing/credits enabled. A ChatGPT subscription does not automatically include API usage.
- Node.js 20.0.0 or newer for local development (optional if deploying directly through the Cloudflare dashboard).

## Deploy from GitHub using Cloudflare dashboard

1. Create a GitHub repository named `ai-english-tutor` (Private is recommended while developing).
2. Upload the contents of this project folder to the repository root. Do not upload the ZIP file itself as the only repository file; extract it first.
3. In Cloudflare Dashboard, open **Workers & Pages** and choose **Create application** / **Import a repository** (the wording may vary).
4. Connect GitHub and authorize access to the `ai-english-tutor` repository.
5. Configure the project as a Workers application using the repository's `wrangler.jsonc`. If asked for a build command, use `npm install`; the deployment configuration is defined in `wrangler.jsonc`.
6. After the first deployment, open the Worker settings and add secrets:
   - `OPENAI_API_KEY` = your private OpenAI API key
   - `OPENAI_MODEL` = `gpt-4.1-mini` (optional; the code has this default)
7. Redeploy if Cloudflare does not automatically redeploy after adding the secret.
8. Open the assigned `workers.dev` URL and test the chat.

Cloudflare dashboard labels can change. Follow the current Workers Git integration flow if the menu labels differ.

## Local development (optional)

```bash
npm install
```

Copy `.dev.vars.example` to `.dev.vars`, then put your own API key in `.dev.vars`.

```bash
npm run dev
```

Open the local URL printed by Wrangler, usually `http://localhost:8787`.

To deploy from a terminal after authenticating Wrangler:

```bash
npx wrangler login
npm run deploy
```

## Important security and product notes

- Never commit `.dev.vars`, real API keys, passwords, or private credentials.
- Set API keys as Cloudflare Worker secrets, not as public environment variables in frontend code.
- This is an MVP starter, not yet a production school platform. Before public launch, add authentication, per-user usage limits, abuse protection/rate limiting, privacy notices, data retention controls, monitoring, and cost controls.
- The avatar currently appears as a still portrait. It is not a talking video avatar yet.
- Voice conversation, speech recognition, pronunciation scoring, and lip-sync are not included in this version. They are planned for a later release and may require additional services and costs.
- The default model is configurable using `OPENAI_MODEL`. Confirm the model is enabled for your API account before changing it.
