# TA2LK CINEMA STUDIO

Arabic-first AI filmmaking workspace.

## First working capability: AI Director

This branch adds a real server-side call to an OpenAI-compatible Chat Completions model. It converts a film idea into a structured 4–8 scene production breakdown, including standalone visual-generation prompts, camera, lighting, audio, and transition notes.

### Required environment variables

- `OPENAI_API_KEY` — required secret.
- `OPENAI_MODEL` — optional; defaults to `gpt-4o-mini`.
- `OPENAI_BASE_URL` — optional; defaults to `https://api.openai.com/v1`. Must expose an OpenAI-compatible `/chat/completions` endpoint.

Local development: copy `.env.example` to `.env.local` and add your own key.
Vercel: Project → Settings → Environment Variables → add the variables → redeploy.

The API key is read only on the server. Never put it in a `NEXT_PUBLIC_` variable or browser code.

## Not yet implemented

- Image/video generation jobs and persistent asset storage.
- User accounts and durable project database.
- Multi-track timeline, trimming, transitions, audio mixing, FFmpeg rendering, MP4 export.
- Voice generation and subtitle timing.

These features must not be advertised as available until implemented and tested.
