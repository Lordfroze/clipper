// ==========================================
// WORKERS INDEX - Vite Worker Imports
// Usage: import AudioExtractWorker from './workers/audioExtract.worker?worker'
// ==========================================

// Worker constructors (import with ?worker in components)
// export const AudioExtractWorker = () => new Worker(new URL('./audioExtract.worker.ts', import.meta.url), { type: 'module' });
// export const TranscribeWorker = () => new Worker(new URL('./transcribe.worker.ts', import.meta.url), { type: 'module' });
// export const AnalyzeWorker = () => new Worker(new URL('./analyze.worker.ts', import.meta.url), { type: 'module' });
// export const RenderWorker = () => new Worker(new URL('./render.worker.ts', import.meta.url), { type: 'module' });

// Types re-export
export type {
  WorkerMessage,
  TranscribeWorkerInput,
  TranscribeWorkerProgress,
  TranscribeWorkerOutput,
  AudioExtractWorkerInput,
  AudioExtractWorkerOutput,
  RenderWorkerInput,
  RenderWorkerProgress,
  RenderWorkerOutput,
} from '../types';