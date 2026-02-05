# ViralCaptions

> Auto-transcribe short videos and generate trending caption styles — entirely in your browser.

![Next.js](https://img.shields.io/badge/Next.js-14-black?style=flat-square)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?style=flat-square)
![Tailwind](https://img.shields.io/badge/Tailwind-3-38bdf8?style=flat-square)
![FFmpeg WASM](https://img.shields.io/badge/FFmpeg-WASM-green?style=flat-square)

## Features

- 🎯 **Auto Transcription** — AI-powered speech-to-text via OpenAI Whisper
- 🎨 **8+ Caption Styles** — TikTok Bold, Netflix, Karaoke, Neon Glow, and more
- ⚡ **Real-time Preview** — See captions on your video as you edit
- 📝 **Caption Editor** — Timeline view, edit text, adjust timing, split segments
- 🔥 **Export with Captions** — Burn subtitles into video using FFmpeg WASM
- 🔒 **Privacy First** — All processing in your browser. Videos never leave your device.

## Quick Start

```bash
# Install dependencies
npm install

# Start dev server
npm run dev

# Build for production
npm run build
npm start
```

Open [http://localhost:3000](http://localhost:3000).

## How It Works

1. **Upload** — Drag & drop your short video (MP4, MOV, WebM, up to 100MB)
2. **Transcribe** — Click "Transcribe" to generate captions via Whisper API
3. **Style** — Choose from 8+ trending caption styles
4. **Edit** — Fine-tune text and timing in the caption editor
5. **Export** — Download your video with burned-in captions

## Configuration

### OpenAI API Key
The app uses OpenAI's Whisper API for transcription. Set your API key in Settings (gear icon). Your key is stored in localStorage and only sent to OpenAI through our API proxy.

## Tech Stack

- **Framework:** Next.js 14 (App Router) + TypeScript
- **Styling:** Tailwind CSS (dark theme)
- **Video Processing:** @ffmpeg/ffmpeg (WASM) — client-side
- **Transcription:** OpenAI Whisper API
- **State:** React hooks (no external state library)
- **Storage:** Client-side only, localStorage for settings

## Docker

```bash
# Build
docker build -t viralcaptions .

# Run
docker run -p 3000:3000 viralcaptions
```

## Architecture

```
src/
├── app/
│   ├── page.tsx              # Landing page
│   ├── layout.tsx            # Root layout (dark theme)
│   ├── editor/page.tsx       # Main editor workspace
│   └── api/transcribe/       # Whisper API proxy
├── components/
│   ├── VideoUpload.tsx       # Drag & drop upload
│   ├── VideoPlayer.tsx       # Video + caption overlay
│   ├── CaptionEditor.tsx     # Timeline + segment editor
│   ├── StylePicker.tsx       # Style preset grid
│   ├── ExportButton.tsx      # FFmpeg WASM export
│   ├── SettingsModal.tsx     # API key config
│   ├── Header.tsx            # Top navigation
│   └── Footer.tsx            # Footer
└── lib/
    ├── ffmpeg.ts             # FFmpeg WASM helpers
    ├── transcribe.ts         # Transcription logic
    ├── caption-styles.ts     # Style definitions
    ├── types.ts              # TypeScript types
    └── utils.ts              # Utility functions
```

## License

MIT
