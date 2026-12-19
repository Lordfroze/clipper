# Yogatama Clip 9:16 - Development Roadmap

## Project Overview
Client-side vertical video clipper (9:16) with AI-powered auto-clipping pipeline.
- **Stack**: Svelte 5 + Vite + TypeScript + Tailwind CSS
- **Deploy**: Self-hosted VPS (nginx + HTTPS for WebGPU)
- **AI Strategy**: API-first (Groq/OpenRouter) with local fallback (transformers.js)

---

## Phase 0: Project Setup & Migration ✅ IN PROGRESS

- [x] Create Vite + Svelte 5 + TypeScript project
- [x] Install dependencies: Tailwind CSS, Phosphor Icons, @huggingface/transformers
- [ ] Configure Tailwind CSS v4 with Vite plugin
- [ ] Migrate existing HTML to Svelte component structure
- [ ] Set up Web Worker infrastructure (Vite `?worker` imports)
- [ ] Configure TypeScript strict mode
- [ ] Set up ESLint + Prettier

---

## Phase 1: Core Video Editor (Migration from HTML)

### 1.1 State Management (Svelte 5 Runes)
- [ ] `videoStore.ts` - Video metadata, trim, crop state
- [ ] `captionStore.ts` - Caption text, typography, position, style state
- [ ] `exportStore.ts` - Export progress, queue, history
- [ ] `uiStore.ts` - Tabs, modals, notifications, safe zone toggle

### 1.2 Components Structure
```
src/lib/components/
├── Header.svelte              # Top nav, status badge, quick export
├── PreviewArea.svelte         # 9:16 canvas, playback controls, safe zone overlay
├── Sidebar.svelte             # Tab navigation container
├── tabs/
│   ├── VideoTab.svelte        # Video input, trimmer, crop framing
│   ├── CaptionTab.svelte      # Caption text, font, alignment
│   ├── StyleTab.svelte        # Outline, background, position, width
│   └── AITab.svelte           # NEW: AI pipeline UI
├── ExportModal.svelte         # Progress modal with cancel
├── NotificationToast.svelte   # Toast notifications
└── common/
    ├── RangeSlider.svelte
    ├── ColorPicker.svelte
    ├── PresetButtons.svelte
    └── Select.svelte
```

### 1.3 Canvas Rendering Engine
- [ ] `renderEngine.ts` - Pure functions for canvas drawing (testable)
- [ ] `useRenderLoop.ts` - requestAnimationFrame loop with OffscreenCanvas support
- [ ] Safe zone overlay (preview only, not exported)
- [ ] Responsive canvas sizing (9:16 aspect ratio)

### 1.4 Video Controls
- [ ] Play/pause/seek with frame-accurate trim boundaries
- [ ] Preview clip mode (auto-stop at trimEnd)
- [ ] Drag & drop video upload with validation
- [ ] Metadata display (duration, resolution, file size)

### 1.5 Export Engine (Current)
- [ ] Canvas.captureStream(30) + MediaRecorder (WebM/VP9)
- [ ] Web Audio API routing for synchronized audio
- [ ] Real-time progress modal with cancel
- [ ] Blob download with proper filename

---

## Phase 2: AI Pipeline Infrastructure

### 2.1 Web Worker Architecture
```
src/lib/workers/
├── audioExtract.worker.ts     # Extract audio from video (Web Audio API)
├── transcribe.worker.ts       # Whisper STT (transformers.js)
├── analyze.worker.ts          # LLM analysis (local transformers.js fallback)
└── render.worker.ts           # OffscreenCanvas rendering for export
```

### 2.2 Audio Extraction
- [ ] Web Audio API based extraction (fast, no deps)
- [ ] Support for trim range extraction
- [ ] Output: WebM/Opus Blob
- [ ] Progress events

### 2.3 Whisper Transcription (transformers.js)
- [ ] Model: `Xenova/whisper-tiny` (39MB) default, `whisper-base` (148MB) option
- [ ] WebGPU acceleration with WASM fallback
- [ ] Quantized weights (q8/q4)
- [ ] Chunked processing: 30s chunks, 5s stride
- [ ] Streaming progress callbacks
- [ ] IndexedDB model caching
- [ ] Indonesian language support
- [ ] Output: segments with timestamps `{start, end, text}`

### 2.4 LLM Analysis (Hybrid API + Local)
#### API Provider (Primary)
- [ ] Groq (free tier): `llama-3.1-8b-instant`
- [ ] OpenRouter fallback: `gemma-2-9b`, `llama-3.1-8b`
- [ ] OpenAI compatible: `gpt-4o-mini`
- [ ] User-provided API keys (stored in localStorage, encrypted optional)

#### Local Fallback (transformers.js)
- [ ] Model: `qwen2.5-0.5b-instruct` / `gemma-2-2b-it` (~300-500MB)
- [ ] WebGPU required for usable speed
- [ ] Quantized (q4/q8)

#### Prompt Engineering
- [ ] Structured prompt for viral clip detection
- [ ] Output schema: JSON array of clips with scores
- [ ] Criteria: hook, emotional peak, actionable insight, standalone
- [ ] Indonesian language optimization

### 2.5 AI Pipeline Store
- [ ] `aiPipelineStore.ts` - Reactive state for entire pipeline
- [ ] Steps: audioExtract → transcribe → analyze → suggestClips
- [ ] Progress tracking per step
- [ ] Error handling with retry
- [ ] Cancel support

---

## Phase 3: AI Features & Auto-Export

### 3.1 AI Tab UI (New Tab)
- [ ] Stepper UI: Extract Audio → Transcribe → Analyze → Clips Ready
- [ ] Progress bars per step with cancel buttons
- [ ] Transcript viewer: clickable segments, seek video on click
- [ ] Suggested clips list: thumbnail, time range, score, reason, title
- [ ] Settings: Whisper model, LLM provider, API key input

### 3.2 Auto-Export Queue System
- [ ] `exportQueueStore.ts` - Queue management
- [ ] Batch export multiple suggested clips
- [ ] Per-clip progress tracking
- [ ] Parallel export (configurable concurrency: 1-3)
- [ ] Error recovery: retry failed, skip, cancel all
- [ ] Export history with timestamps

### 3.3 Thumbnail Generation
- [ ] Extract frame at clip start (or midpoint)
- [ ] Canvas draw frame → toBlob → object URL
- [ ] Display in suggested clips list

### 3.4 Clip Application
- [ ] "Apply & Export" button per clip → fills trimmer + triggers export
- [ ] "Export All Selected" → queue multiple clips
- [ ] Auto-generate filenames: `{videoName}-clip-{index}-{title}.webm`

---

## Phase 4: Production Hardening

### 4.1 Performance Optimization
- [ ] OffscreenCanvas for export rendering (non-blocking)
- [ ] Web Worker for transcription (already planned)
- [ ] Lazy-load AI modules (dynamic import on AI tab open)
- [ ] Model preload option in settings
- [ ] Memory management: revokeObjectURL, cleanup workers

### 4.2 PWA & Offline Support
- [ ] Service Worker (Workbox) for static assets
- [ ] Model caching in IndexedDB (transformers.js built-in)
- [ ] Offline fallback UI
- [ ] Install prompt

### 4.3 Settings Persistence
- [ ] LocalStorage for user preferences
- [ ] API keys (encrypted with Web Crypto API optional)
- [ ] Last used: font, colors, positions, AI settings
- [ ] Export history (last 50)

### 4.4 Error Handling & UX
- [ ] Global error boundary
- [ ] User-friendly error messages
- [ ] Retry mechanisms with exponential backoff
- [ ] Loading skeletons
- [ ] Keyboard shortcuts (Space=play, ←/→=seek, etc.)

### 4.5 Accessibility
- [ ] ARIA labels
- [ ] Focus management
- [ ] Screen reader announcements for progress
- [ ] High contrast mode support

---

## Phase 5: VPS Deployment

### 5.1 Build Configuration
- [ ] Production build: `npm run build`
- [ ] Output: `dist/` static files
- [ ] Environment variables for API endpoints (if proxy needed)

### 5.2 Nginx Configuration
- [ ] HTTPS (Let's Encrypt/Certbot) - **Required for WebGPU**
- [ ] Static file serving with caching headers
- [ ] Gzip/Brotli compression
- [ ] CSP headers for security
- [ ] Service Worker scope

### 5.3 Monitoring
- [ ] Basic access logs
- [ ] Error tracking (Sentry self-hosted or simple log aggregation)
- [ ] Performance metrics (Web Vitals)

---

## Technical Decisions Log

| Decision | Choice | Rationale |
|----------|--------|-----------|
| Framework | Svelte 5 + Vite | Compile-time reactivity, small bundle, great for canvas apps |
| Styling | Tailwind CSS v4 | Utility-first, dark mode built-in, small output |
| Icons | Phosphor Icons | Consistent, tree-shakeable, CDN/npm both work |
| STT | transformers.js (Whisper) | Runs in browser, WebGPU accelerated, no server needed |
| LLM Primary | Groq API (llama-3.1-8b-instant) | Free tier, fast, Indonesian support, OpenAI compatible |
| LLM Fallback | transformers.js (qwen2.5-0.5b) | Privacy mode, offline capable |
| Audio Extract | Web Audio API | Zero deps, fast, real-time |
| Export Format | WebM/VP9/Opus | Browser native, good quality, no licensing |
| Video Max | 1 hour | Audio ~60MB, manageable in browser memory |
| Deploy | VPS + nginx + HTTPS | Full control, WebGPU requires secure context |

---

## File Structure (Target)

```
yogatama-clip/
├── public/
│   ├── vite.svg
│   └── manifest.webmanifest
├── src/
│   ├── lib/
│   │   ├── components/
│   │   │   ├── Header.svelte
│   │   │   ├── PreviewArea.svelte
│   │   │   ├── Sidebar.svelte
│   │   │   ├── ExportModal.svelte
│   │   │   ├── NotificationToast.svelte
│   │   │   ├── tabs/
│   │   │   │   ├── VideoTab.svelte
│   │   │   │   ├── CaptionTab.svelte
│   │   │   │   ├── StyleTab.svelte
│   │   │   │   └── AITab.svelte
│   │   │   └── common/
│   │   ├── stores/
│   │   │   ├── videoStore.ts
│   │   │   ├── captionStore.ts
│   │   │   ├── exportStore.ts
│   │   │   ├── uiStore.ts
│   │   │   ├── aiPipelineStore.ts
│   │   │   └── exportQueueStore.ts
│   │   ├── workers/
│   │   │   ├── audioExtract.worker.ts
│   │   │   ├── transcribe.worker.ts
│   │   │   ├── analyze.worker.ts
│   │   │   └── render.worker.ts
│   │   ├── utils/
│   │   │   ├── renderEngine.ts
│   │   │   ├── audio.ts
│   │   │   ├── format.ts
│   │   │   ├── analyze.ts
│   │   │   └── crypto.ts
│   │   ├── types/
│   │   │   └── index.ts
│   │   └── hooks/
│   │       ├── useRenderLoop.ts
│   │       └── useMediaRecorder.ts
│   ├── app.html
│   ├── app.css
│   ├── App.svelte
│   ├── main.ts
│   └── vite-env.d.ts
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
├── tailwind.config.js
└── todo.md
```

---

## Immediate Next Steps (Priority Order)

1. [ ] Configure Tailwind CSS v4 in `vite.config.ts` and `app.css`
2. [ ] Create type definitions (`src/lib/types/index.ts`)
3. [ ] Create core stores with Svelte 5 runes
4. [ ] Build `renderEngine.ts` (pure functions, no DOM deps)
5. [ ] Create `PreviewArea.svelte` with canvas + playback
6. [ ] Build tab components (Video, Caption, Style)
7. [ ] Implement export engine with MediaRecorder
8. [ ] Set up Web Worker infrastructure
9. [ ] Implement audio extraction worker
10. [ ] Implement Whisper transcription worker
11. [ ] Build AI analysis (API + local)
12. [ ] Create AITab.svelte with full pipeline UI
13. [ ] Build export queue system
14. [ ] Polish, test, deploy to VPS

---

## Notes for 1-Hour Video Handling

- **Audio size**: ~60MB for 1hr opus @ 48kbps
- **Whisper processing**: ~10-20 minutes on CPU (tiny), ~2-5 min on WebGPU
- **Chunking**: 30s chunks = 120 chunks for 1hr → process sequentially with progress
- **LLM context**: Full transcript fits in 8k-32k context window
- **Memory**: Keep only current chunk in memory, stream results to store
- **Export queue**: Process sequentially to avoid memory pressure

---

## API Key Management

```typescript
// Secure storage pattern
const STORAGE_KEY = 'yg_clip_api_keys';

interface StoredKeys {
  groq?: string;
  openrouter?: string;
  openai?: string;
}

// Encrypt with Web Crypto API (optional but recommended)
async function encryptKey(key: string): Promise<string> { ... }
async function decryptKey(encrypted: string): Promise<string> { ... }
```

---

## Environment Variables (VPS)

```bash
# .env.production
VITE_APP_TITLE="Yogatama Clip 9:16"
# No API keys in env - user provides their own
```

---

*Last updated: 2026-12-19*
*Status: Phase 0 in progress*