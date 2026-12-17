# Winer · one decision, one useful test

Turn a decision into a shareable brief: pick a project and a mode, add context if useful, then copy or download plain text. The brief is a template, not a generated model review.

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
