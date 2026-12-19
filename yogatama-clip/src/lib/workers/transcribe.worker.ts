// ==========================================
// TRANSCRIPTION WORKER - Whisper via transformers.js
// Runs in Web Worker to keep main thread responsive
// ==========================================

import type {
  TranscriptSegment,
  TranscribeWorkerInput,
  TranscribeWorkerProgress,
  TranscribeWorkerOutput,
  WorkerMessage,
} from '../types';

// Configure transformers.js
// Note: In worker, we need to set up the environment
let pipeline: any = null;
let isModelLoading = false;

// Initialize transformers.js pipeline
async function initPipeline(model: 'tiny' | 'base') {
  if (pipeline) return pipeline;

  isModelLoading = true;

  // Dynamic import to avoid bundling issues
  const { pipeline: hfPipeline, env } = await import('@huggingface/transformers');

  // Configure for browser
  env.allowLocalModels = false;
  env.useBrowserCache = true;
  env.cacheDir = 'transformers-cache';

  // Use WebGPU if available, fallback to WASM
  const device = (navigator as any).gpu ? 'webgpu' : 'wasm';

  const modelId = model === 'tiny' ? 'Xenova/whisper-tiny' : 'Xenova/whisper-base';

  self.postMessage({
    type: 'MODEL_LOADING',
    payload: { model: modelId, device },
  } as WorkerMessage<{ model: string; device: string }>);

  pipeline = await hfPipeline('automatic-speech-recognition', modelId, {
    dtype: 'q8', // Quantized for smaller size
    device,
    progress_callback: (progress: { status: string; progress: number; file: string }) => {
      self.postMessage({
        type: 'MODEL_LOAD_PROGRESS',
        payload: progress,
      } as WorkerMessage<typeof progress>);
    },
  });

  isModelLoading = false;

  self.postMessage({
    type: 'MODEL_LOADED',
    payload: { model: modelId, device },
  } as WorkerMessage<{ model: string; device: string }>);

  return pipeline;
}

self.onmessage = async (event: MessageEvent<WorkerMessage<TranscribeWorkerInput>>) => {
  const { type, payload } = event.data;

  if (type !== 'TRANSCRIBE') return;

  const { audio, language, model } = payload;

  try {
    // Initialize pipeline if needed
    const transcriber = await initPipeline(model);

    // Convert audio blob to array buffer
    const arrayBuffer = await audio.arrayBuffer();

    // Report start
    self.postMessage({
      type: 'TRANSCRIBE_START',
      payload: { duration: audio.size },
    } as WorkerMessage<{ duration: number }>);

    // Run transcription with chunked processing
    const result = await transcriber(arrayBuffer, {
      chunk_length_s: 30,
      stride_length_s: 5,
      language,
      return_timestamps: true,
      callback: (chunk: { progress: number; text: string }) => {
        self.postMessage({
          type: 'TRANSCRIBE_PROGRESS',
          payload: { progress: chunk.progress * 100 },
        } as WorkerMessage<TranscribeWorkerProgress>);
      },
    });

    // Extract segments with timestamps
    const segments: TranscriptSegment[] = (result.chunks || []).map((chunk: any) => ({
      start: chunk.timestamp?.[0] ?? 0,
      end: chunk.timestamp?.[1] ?? chunk.timestamp?.[0] ?? 0,
      text: chunk.text?.trim() ?? '',
    })).filter((s: TranscriptSegment) => s.text.length > 0);

    self.postMessage({
      type: 'TRANSCRIBE_COMPLETE',
      payload: { segments },
    } as WorkerMessage<TranscribeWorkerOutput>);
  } catch (error) {
    self.postMessage({
      type: 'TRANSCRIBE_ERROR',
      payload: { error: error instanceof Error ? error.message : 'Transcription failed' },
    } as WorkerMessage<{ error: string }>);
  }
};

// Handle cleanup
self.onerror = (error) => {
  console.error('Transcription worker error:', error);
  self.postMessage({
    type: 'TRANSCRIBE_ERROR',
    payload: { error: 'Worker error: ' + error.message },
  } as WorkerMessage<{ error: string }>);
};

export {}; // Make this a module