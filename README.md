# AI CINEMA STUDIO — Phase 1

Arabic-first, mobile-friendly foundation for an AI filmmaking and editing studio.

## Included
- Responsive Arabic RTL studio dashboard.
- Studio, projects, editor, and media-library sections.
- Local browser previews for media selected from the device.
- Starter director endpoint that returns a clearly labelled demo scene outline. It does not call an AI model or generate video.
- Initial editing workspace UI; real timeline editing and export are not implemented yet.

## Run
Requires Node.js 20.9+.

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Deployment
Import this repository into Vercel. No provider keys are needed for this phase.

## Roadmap
1. Connect a text-model provider to the director endpoint.
2. Add authenticated project storage and secure media uploads.
3. Integrate a video-generation provider through a server-side adapter.
4. Implement a real multi-track editor and FFmpeg rendering worker.
5. Add audio, captions, color pipeline, job progress, and MP4 exports.

Never expose provider API keys in browser code. Store them as encrypted server environment variables. Video generation and 1080p/4K export are not available until their engines are integrated and tested.
