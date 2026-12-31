# AI CINEMA STUDIO — Production Workspace
Arabic-first filmmaking workspace built with Next.js App Router and React.

## Current capabilities
- Responsive Arabic RTL production dashboard and mobile navigation.
- Director workspace with editable storyboard cards and scene metadata.
- AI scene planning through an OpenAI-compatible Chat Completions endpoint.
- Multi-track timeline for imported video, image, and audio assets.
- Native browser media preview and add/remove clips.
- Project metadata and edit decisions autosaved to browser localStorage.

## Run
Requires Node.js 20.9+.
\`\`\`bash
npm install
npm run dev
\`\`\`

## AI director setup
Configure server-side environment variables:
- OPENAI_API_KEY (required secret)
- OPENAI_BASE_URL (optional; defaults to https://api.openai.com/v1)
- OPENAI_MODEL (optional; defaults to gpt-4.1-mini)

Never expose provider keys in browser code or commit them to Git. Without a key, the endpoint returns a setup message instead of pretending to generate an AI storyboard.

## Current limitations
- Media files use browser object URLs and may need re-import after reload. No cloud upload yet.
- Project metadata is saved only in the current browser. Cross-device sync requires authentication and a database.
- Timeline is an interactive assembly workspace, not yet a frame-accurate nonlinear editor.
- Final MP4 rendering/export is not implemented. A production render pipeline should use Remotion and/or FFmpeg with a background worker.
- AI video generation requires a video provider, billing account, secure key storage, and job polling workflow.

## Roadmap
1. Authentication and durable project storage (Postgres + object storage).
2. Video provider adapter with queue jobs, cost estimates, retries, and status polling.
3. Remotion/FFmpeg rendering workers.
4. Frame-accurate editing, transitions, captions, audio mixing, and export presets.
5. Signed uploads, asset lifecycle, background processing, and monitoring.

All provider calls must remain server-side. Never put secrets in NEXT_PUBLIC_* variables.
