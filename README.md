# Winer · one decision, one useful test

Turn a decision into a shareable brief: pick a project and a mode, add context if useful, then copy or download plain text. The brief is a template, not a generated model review.

## Rehearse a real decision

Choose **Rehearse a decision** from the home page. Work through three prompts:
the decision, the smallest test and the success signal. Each can take a real
microphone recording (up to 90 seconds), or you can type without recording.
Listen back, download or discard a take, then write your own takeaway and
choose a review date. The resulting experiment enters the decision journal.

Recording requires HTTPS or localhost and browser microphone permission.
Audio remains in the current tab, is not uploaded or stored after leaving the
page, and is not transcribed or answered by a model. Save only records the
written experiment. Download any recording you want to retain before leaving.
The existing provider-backed live conversation is a separate, optional
workspace flow described below.

## Try it without keys

Open **Try a fictional decision** on the home screen for a three-step sandbox. It uses labeled sample evidence and does not save anything. See [the launch brief](docs/launch.md) for the 60-second demo and announcement drafts.

Use Node.js 22 or newer. Run `npm ci`, `npm run build`, then `npm start`. Open http://localhost:3000/dashboard. The local workspace has **no account or cloud sync**. Projects and optional background live in this browser, unencrypted. The decision draft and transcript stay in memory. Use Settings to clear local data, including any obsolete key storage from the earlier prototype.

## Optional voice setup

For a private local test, configure `.env` with `ELEVENLABS_API_KEY`, `SPEECH_ENGINE_ID`, `LLM_API_KEY`, and a random `WINER_VOICE_ACCESS_CODE` of at least 24 characters. Do not prefix secrets with `NEXT_PUBLIC_`. Use a code distinct from all API keys. Set `LLM_BASE_URL`, `LLM_MODEL` and `LLM_MODEL_FAST` for your chosen OpenAI-compatible endpoint. The token route fails closed without configuration. A shared code is for a private prototype only; add authenticated accounts, rate limits and provider budgets before public hosting.

Configure the Speech Engine to reach your server at a secure WebSocket URL ending in `/ws` on port 3001. If you need to create an engine, review `scripts/create-speech-engine.ts` and the [ElevenLabs guide](https://elevenlabs.io/docs/eleven-api/guides/cookbooks/speech-engine) first. Start `npm run speech-engine` alongside the web app. Start the call explicitly with your workspace code; a browser with microphone permission is required. Audio goes to ElevenLabs and the conversation transcript to your configured model. Sharing a brief is a separate action. Calls can cost money.

## Checks

- Build without any provider keys. Add a project, reload it and select it on the dashboard. Try changing modes, downloading the brief and clearing local data.
- Without voice configuration, POST /api/token returns 503 without requesting microphone access. A missing or wrong code on a configured server returns 401.
- Live voice, provider billing and network deployment require separate verification. No Appwrite setup is required for local projects.

Built by [Alok Raj Shahi](https://github.com/alokrajshahi04) for ElevenHacks.

## Keep a decision journal

On the workspace, choose **Turn this into an experiment**. Write the smallest test
you can run, an observable success signal and a review date. The Journal groups
due, upcoming and reviewed decisions. Review one to add evidence and choose keep,
revise or stop. Plans and manually written outcomes stay in the browser; there is
no automatic reminder, account or AI assessment. Download a plain-text copy before
clearing browser data. Tests: `npm run test:journal`.


## Cloudflare Pages: browser-only preview

Use the repository root as the build directory, `npm run build:pages` as
the build command, and `out` as the output directory. Choose the **Next.js
(Static HTML Export)** framework preset, or set those values manually. The
build stages a local-only copy without API routes or legacy account screens;
normal `npm run build` retains the full Next.js application. There is no
Server Actions or provider configuration to supply in Pages.

Preview the exported files at `http://localhost` before publishing:
`python3 -m http.server 8080 --bind 127.0.0.1 --directory out`.
The result has directory indexes for direct nested URLs and a 404 page.
No hosted deployment is performed by the build command.
Microphone recording works on localhost or HTTPS. Audio playback and the
decision journal work in this static build. The separate ElevenLabs token/model
workflow does not: use the server build with private credentials if you opt in.
