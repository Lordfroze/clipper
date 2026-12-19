# Yogatama Clip 9:16

Client-side vertical video clipper (9:16) with AI-powered auto-clipping pipeline.

## Quick Start

```bash
cd yogatama-clip
npm install
npm run dev
```

Open http://localhost:5173

## Build for Production

```bash
npm run build
npm run preview  # test locally
```

Deploy `dist/` folder to any static hosting.

## Features

- **Video Editor**: Trim, 9:16 smart crop, caption studio
- **Export**: 1080×1920 WebM, synced audio, real-time progress
- **AI Pipeline**: Whisper STT → LLM Analysis → Auto-clips → Batch export
- **Providers**: Groq (free), OpenRouter, OpenAI, Ollama (local), Local (browser)

## AI Setup

### Groq (Recommended - Free)
1. Get key: https://console.groq.com
2. App → Tab 4 → Groq → Paste key

### Ollama (Local VPS)
```bash
# On VPS
curl -fsSL https://ollama.com/install.sh | sh
ollama pull qwen2.5:0.5b
# App → Tab 4 → Ollama → http://your-vps:11434
```

## Tech Stack

- Svelte 5 + Vite + TypeScript
- Tailwind CSS v4
- @huggingface/transformers (Whisper, LLM)
- Web Audio API, Canvas 2D, MediaRecorder
- Web Workers for off-main-thread processing

## Project Structure

```
src/
├── lib/
│   ├── components/   # UI components
│   ├── stores/       # Reactive state (Svelte 5 runes)
│   ├── utils/        # Pure functions
│   ├── workers/      # Web Workers
│   └── types/        # TypeScript definitions
├── App.svelte
├── app.css
└── main.ts
```

See root [README.md](../README.md) for full documentation.