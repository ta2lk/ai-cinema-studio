# AI CINEMA STUDIO — Phase 1 foundation

Arabic-first, mobile-friendly foundation for an AI filmmaking and editing studio.

## Implemented
- Responsive Arabic RTL studio dashboard.
- Director prompt validation in the browser and API (maximum 2,000 characters).
- Clearly labelled demo scene outline. It does **not** call an AI model or generate video.
- Local media import for image, video, and audio files, with a 100 MB per-file limit.
- Browser-only media previews in the editor for image, video, and audio.
- Media removal and object-URL cleanup when items are removed or the page is closed.
- Clear disclosure that imported media is not uploaded and project data is not persisted.

## Known limitations
- No AI provider is connected.
- No actual video generation, timeline editing, transitions, audio mixing, rendering, or MP4 export.
- Projects and media are not saved to a server or synchronized between devices.
- Media previews use temporary browser object URLs and disappear when the page session ends.

## Run
Requires Node.js 20.9+.

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Next engineering milestones
1. Add durable project storage and authentication.
2. Add a server-side AI director adapter with secure provider credentials.
3. Add video-generation provider adapters and asynchronous job tracking.
4. Build a real multi-track editor and FFmpeg rendering worker.
5. Add captions, audio mixing, export presets, and downloadable MP4 output.

Never expose provider API keys in browser code. Store them as server environment variables. Do not advertise generation or export until the connected engines are implemented and tested.
