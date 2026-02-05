# ViralCaptions — Product Specification

## Overview
ViralCaptions is a browser-based web application that auto-transcribes short videos and generates styled captions/subtitles. Users upload a video, get AI-powered transcription, customize caption styles, preview in real-time, and export with burned-in captions — all without leaving their browser.

## Target Audience
- Content creators (TikTok, YouTube Shorts, Instagram Reels)
- Social media managers
- Marketing teams
- Podcasters creating video clips
- Anyone who needs captions on short-form video

## Core Value Proposition
**"Upload → Transcribe → Style → Export"** — the entire caption workflow in under 2 minutes, completely client-side. No account needed to start.

## Features

### MVP (v1.0)
1. **Video Upload** — Drag & drop, MP4/MOV/WebM, up to 100MB, max 5 min
2. **Auto Transcription** — OpenAI Whisper API via secure proxy (user provides their key)
3. **Caption Editor** — Timeline view, edit text, adjust start/end times, split/merge/delete segments
4. **Style Presets** — 8 styles: Bold Center (TikTok), Bottom Bar, Karaoke, Netflix, Minimal, Gradient, Neon Glow, Typewriter
5. **Real-time Preview** — CSS-based caption overlay on video player
6. **Export** — FFmpeg WASM burns captions into video, downloads as MP4

### Future (v2.0+)
- Browser Web Speech API as free fallback transcription
- SRT/VTT export
- Multi-language support
- Custom font upload
- Team sharing (link-based)
- Batch processing
- Mobile-responsive editor

## Tech Stack
- **Framework:** Next.js 14 (App Router) + TypeScript
- **Styling:** Tailwind CSS, dark theme
- **Video Processing:** @ffmpeg/ffmpeg (WASM) — client-side
- **Transcription:** OpenAI Whisper API (proxied through Next.js API route)
- **Storage:** None — all client-side, localStorage for settings only

## Architecture
```
Browser
├── Landing Page (upload CTA)
├── Editor Page
│   ├── Video Player (HTML5 <video> + CSS overlay)
│   ├── Style Picker (8 presets)
│   ├── Caption Editor (timeline + segment list)
│   └── Export Button (lazy-loads FFmpeg WASM)
└── API Route (/api/transcribe)
    └── Proxies to OpenAI Whisper API
```

## Monetization
- **Free Tier:** 1 video/day, watermark on export, 5 free styles
- **Pro ($14/mo):** Unlimited videos, no watermark, all styles (including Gradient, Neon, Typewriter), priority support

## Privacy
- Videos never leave the user's browser (except audio sent to OpenAI for transcription)
- API keys stored in localStorage only
- No analytics, no cookies, no tracking in MVP
