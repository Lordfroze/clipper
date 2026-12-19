// ==========================================
// ANALYSIS WORKER - Local LLM via transformers.js
// Fallback when no API key provided
// ==========================================

import type {
  TranscriptSegment,
  InterestingClip,
  WorkerMessage,
} from '../types';

const CLIP_ANALYSIS_PROMPT = `Anda adalah editor video viral untuk TikTok/Reels/Shorts.
Analisis transkrip dan identifikasi 3-5 segmen paling viral (15-60 detik).

KRITERIA:
1. HOOK KUAT (0-3 detik): Pertanyaan, statement kontroversial, janji value
2. STRUKTUR: Setup → Conflict → Payoff
3. EMOSI: Kejut, sedih, marah, tertawa, inspired, relatable
4. ACTIONABLE: Tips praktis, life hack, fakta menarik
5. STANDALONE: Bisa dipahami tanpa konteks lain

OUTPUT HANYA JSON ARRAY:
[
  {"start": 12.5, "end": 45.2, "score": 0.92, "reason": "Hook 'Jangan beli iPhone 15!' di detik 12, payoff tips hemat di detik 40", "suggestedTitle": "Alasan Jangan Beli iPhone 15"}
]`;

let generator: any = null;
let isModelLoading = false;

async function initGenerator(modelName = 'qwen2.5-0.5b-instruct') {
  if (generator) return generator;

  isModelLoading = true;

  const { pipeline: hfPipeline, env } = await import('@huggingface/transformers');

  env.allowLocalModels = false;
  env.useBrowserCache = true;
  env.cacheDir = 'transformers-cache';

  const device = (navigator as any).gpu ? 'webgpu' : 'wasm';

  self.postMessage({
    type: 'MODEL_LOADING',
    payload: { model: modelName, device },
  } as WorkerMessage<{ model: string; device: string }>);

  // Use text-generation pipeline
  generator = await hfPipeline('text-generation', `Xenova/${modelName}`, {
    dtype: 'q4', // More aggressive quantization for smaller model
    device,
    progress_callback: (progress: any) => {
      self.postMessage({
        type: 'MODEL_LOAD_PROGRESS',
        payload: progress,
      } as WorkerMessage<any>);
    },
  });

  isModelLoading = false;

  self.postMessage({
    type: 'MODEL_LOADED',
    payload: { model: modelName, device },
  } as WorkerMessage<{ model: string; device: string }>);

  return generator;
}

function buildPrompt(segments: TranscriptSegment[]): string {
  const transcriptText = segments
    .map((s) => `[${s.start.toFixed(1)}-${s.end.toFixed(1)}] ${s.text}`)
    .join('\n');

  return `${CLIP_ANALYSIS_PROMPT}\n\nTranskrip:\n${transcriptText}\n\nOutput JSON:`;
}

function validateClips(clips: unknown[]): InterestingClip[] {
  if (!Array.isArray(clips)) return [];

  return clips
    .filter((clip): clip is Record<string, unknown> => {
      return (
        clip &&
        typeof clip.start === 'number' &&
        typeof clip.end === 'number' &&
        typeof clip.score === 'number' &&
        typeof clip.reason === 'string' &&
        typeof clip.suggestedTitle === 'string'
      );
    })
    .map((clip) => ({
      start: Math.max(0, clip.start),
      end: Math.max(clip.start + 0.1, clip.end),
      score: Math.max(0, Math.min(1, clip.score)),
      reason: clip.reason.slice(0, 200),
      suggestedTitle: clip.suggestedTitle.slice(0, 60),
    }))
    .filter((clip) => clip.end - clip.start >= 5 && clip.end - clip.start <= 120)
    .sort((a, b) => b.score - a.score);
}

self.onmessage = async (event: MessageEvent<WorkerMessage<{ segments: TranscriptSegment[]; model?: string }>>) => {
  const { type, payload } = event.data;

  if (type !== 'ANALYZE') return;

  const { segments, model = 'qwen2.5-0.5b-instruct' } = payload;

  try {
    const gen = await initGenerator(model);
    const prompt = buildPrompt(segments);

    self.postMessage({
      type: 'ANALYZE_START',
      payload: { segmentCount: segments.length },
    } as WorkerMessage<{ segmentCount: number }>);

    // Generate with structured output guidance
    const result = await gen(prompt, {
      max_new_tokens: 1024,
      temperature: 0.3,
      top_p: 0.9,
      do_sample: true,
      return_full_text: false,
    });

    const generatedText = result[0]?.generated_text ?? '';

    // Extract JSON from response
    let clips: InterestingClip[] = [];
    try {
      // Try to find JSON array in the response
      const jsonMatch = generatedText.match(/\[[\s\S]*\]/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        clips = validateClips(parsed);
      }
    } catch (e) {
      console.warn('Failed to parse LLM output:', e);
    }

    self.postMessage({
      type: 'ANALYZE_COMPLETE',
      payload: { clips },
    } as WorkerMessage<{ clips: InterestingClip[] }>);
  } catch (error) {
    self.postMessage({
      type: 'ANALYZE_ERROR',
      payload: { error: error instanceof Error ? error.message : 'Analysis failed' },
    } as WorkerMessage<{ error: string }>);
  }
};

export {}; // Make this a module