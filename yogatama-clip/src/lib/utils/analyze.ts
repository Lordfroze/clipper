// ==========================================
// LLM ANALYSIS - Prompt Engineering & API Calls
// ==========================================

import type { TranscriptSegment, InterestingClip } from '../types';

/**
 * System prompt for viral clip detection
 * Optimized for Indonesian content, TikTok/Reels/Shorts format
 */
export const CLIP_ANALYSIS_PROMPT = `Anda adalah editor video viral profesional untuk TikTok, Instagram Reels, dan YouTube Shorts.
Tugas Anda: Analisis transkrip video dan identifikasi 3-5 segmen paling potensial viral (15-60 detik per clip).

KRITERIA CLIP VIRAL:
1. **HOOK KUAT (detik 0-3)**: Pertanyaan provokatif, statement kontroversial, janji value, angka menarik, atau "secret"
2. **STRUKTUR STORY**: Setup → Conflict/Tension → Payoff/Resolution
3. **EMOTIONAL PEAK**: Kejut, sedih, marah, tertawa, inspired, relatable
4. **ACTIONABLE INSIGHT**: Tips praktis, life hack, tutorial singkat, fakta menarik
5. **STANDALONE**: Tidak butuh konteks video lain, bisa dipahami sendiri
6. **PACING**: Cepat, tidak ada dead air, visual-text sync

FORMAT OUTPUT (HANYA JSON ARRAY, TIDAK ADA TEKS LAIN):
[
  {
    "start": 12.5,
    "end": 45.2,
    "score": 0.92,
    "reason": "Hook 'Jangan beli iPhone 15!' di detik 12, payoff tips hemat di detik 40, pacing cepat",
    "suggestedTitle": "Alasan Jangan Beli iPhone 15"
  },
  {
    "start": 78.0,
    "end": 102.5,
    "score": 0.87,
    "reason": "Storytelling relatable gagal diet 5x, twist di menit 1:30, actionable tip akhir",
    "suggestedTitle": "Gagal Diet 5x? Coba Ini"
  }
]

ATURAN KETAT:
- start < end, durasi 15-60 detik (ideal 20-45s)
- score 0-1 (0.7+ = layak viral)
- reason dalam bahasa Indonesia, spesifik ke timestamp
- suggestedTitle < 50 karakter, clickbaity tapi jujur
- HANYA output JSON array, tanpa markdown, tanpa penjelasan`;

/**
 * Build user prompt from transcript segments
 */
export function buildAnalysisPrompt(segments: TranscriptSegment[]): string {
  const transcriptText = segments
    .map((s) => `[${s.start.toFixed(1)}-${s.end.toFixed(1)}] ${s.text}`)
    .join('\n');

  return `Transkrip video (format: [start-end] text):\n${transcriptText}\n\nAnalisis dan berikan 3-5 clip viral terbaik:`;
}

/**
 * Call Groq API for analysis
 */
export async function analyzeWithGroq(
  segments: TranscriptSegment[],
  apiKey: string,
  model = 'llama-3.1-8b-instant'
): Promise<InterestingClip[]> {
  const prompt = buildAnalysisPrompt(segments);

  const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model,
      messages: [
        { role: 'system', content: CLIP_ANALYSIS_PROMPT },
        { role: 'user', content: prompt },
      ],
      temperature: 0.3,
      max_tokens: 2000,
      response_format: { type: 'json_object' },
    }),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(`Groq API error: ${response.status} - ${error.error?.message || response.statusText}`);
  }

  const data = await response.json();
  const content = data.choices?.[0]?.message?.content;

  if (!content) {
    throw new Error('Empty response from Groq');
  }

  try {
    const parsed = JSON.parse(content);
    // Handle both { clips: [...] } and direct array [...]
    const clips = Array.isArray(parsed) ? parsed : parsed.clips || [];
    return validateClips(clips);
  } catch (e) {
    throw new Error(`Failed to parse Groq response: ${e}`);
  }
}

/**
 * Call OpenRouter API for analysis
 */
export async function analyzeWithOpenRouter(
  segments: TranscriptSegment[],
  apiKey: string,
  model = 'google/gemma-2-9b-it:free'
): Promise<InterestingClip[]> {
  const prompt = buildAnalysisPrompt(segments);

  const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
      'HTTP-Referer': window.location.origin,
      'X-Title': 'Yogatama Clip 9:16',
    },
    body: JSON.stringify({
      model,
      messages: [
        { role: 'system', content: CLIP_ANALYSIS_PROMPT },
        { role: 'user', content: prompt },
      ],
      temperature: 0.3,
      max_tokens: 2000,
      response_format: { type: 'json_object' },
    }),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(`OpenRouter API error: ${response.status} - ${error.error?.message || response.statusText}`);
  }

  const data = await response.json();
  const content = data.choices?.[0]?.message?.content;

  if (!content) {
    throw new Error('Empty response from OpenRouter');
  }

  try {
    const parsed = JSON.parse(content);
    const clips = Array.isArray(parsed) ? parsed : parsed.clips || [];
    return validateClips(clips);
  } catch (e) {
    throw new Error(`Failed to parse OpenRouter response: ${e}`);
  }
}

/**
 * Call Ollama (local) for analysis
 */
export async function analyzeWithOllama(
  segments: TranscriptSegment[],
  baseUrl: string,
  model: string
): Promise<InterestingClip[]> {
  const prompt = buildAnalysisPrompt(segments);

  const response = await fetch(`${baseUrl}/api/generate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model,
      prompt: `${CLIP_ANALYSIS_PROMPT}\n\n${prompt}`,
      stream: false,
      format: 'json',
      options: {
        temperature: 0.3,
        num_predict: 2000,
      },
    }),
  });

  if (!response.ok) {
    throw new Error(`Ollama API error: ${response.status}`);
  }

  const data = await response.json();
  const content = data.response;

  if (!content) {
    throw new Error('Empty response from Ollama');
  }

  try {
    const parsed = JSON.parse(content);
    const clips = Array.isArray(parsed) ? parsed : parsed.clips || [];
    return validateClips(clips);
  } catch (e) {
    throw new Error(`Failed to parse Ollama response: ${e}`);
  }
}

/**
 * Call OpenAI-compatible API (for local proxies, etc.)
 */
export async function analyzeWithOpenAICompatible(
  segments: TranscriptSegment[],
  apiKey: string,
  baseUrl: string,
  model: string
): Promise<InterestingClip[]> {
  const prompt = buildAnalysisPrompt(segments);

  const response = await fetch(`${baseUrl}/chat/completions`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model,
      messages: [
        { role: 'system', content: CLIP_ANALYSIS_PROMPT },
        { role: 'user', content: prompt },
      ],
      temperature: 0.3,
      max_tokens: 2000,
      response_format: { type: 'json_object' },
    }),
  });

  if (!response.ok) {
    throw new Error(`API error: ${response.status}`);
  }

  const data = await response.json();
  const content = data.choices?.[0]?.message?.content;

  if (!content) {
    throw new Error('Empty response');
  }

  try {
    const parsed = JSON.parse(content);
    const clips = Array.isArray(parsed) ? parsed : parsed.clips || [];
    return validateClips(clips);
  } catch (e) {
    throw new Error(`Failed to parse response: ${e}`);
  }
}

/**
 * Validate and sanitize clips from LLM output
 */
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
    .filter((clip) => clip.end - clip.start >= 5 && clip.end - clip.start <= 120) // 5s-2min
    .sort((a, b) => b.score - a.score);
}

/**
 * Main analysis dispatcher - chooses provider based on config
 */
export async function analyzeTranscript(
  segments: TranscriptSegment[],
  config: {
    provider: 'groq' | 'openrouter' | 'openai' | 'ollama' | 'local';
    apiKey?: string;
    ollamaUrl?: string;
    ollamaModel?: string;
    openaiBaseUrl?: string;
    openaiModel?: string;
  }
): Promise<InterestingClip[]> {
  const { provider, apiKey, ollamaUrl, ollamaModel, openaiBaseUrl, openaiModel } = config;

  switch (provider) {
    case 'groq':
      if (!apiKey) throw new Error('Groq API key required');
      return analyzeWithGroq(segments, apiKey);

    case 'openrouter':
      if (!apiKey) throw new Error('OpenRouter API key required');
      return analyzeWithOpenRouter(segments, apiKey);

    case 'openai':
      if (!apiKey) throw new Error('OpenAI API key required');
      return analyzeWithOpenAICompatible(segments, apiKey, openaiBaseUrl || 'https://api.openai.com/v1', openaiModel || 'gpt-4o-mini');

    case 'ollama':
      return analyzeWithOllama(segments, ollamaUrl || 'http://localhost:11434', ollamaModel || 'qwen2.5:0.5b');

    case 'local':
      // Will be handled by transformers.js in worker
      throw new Error('Local analysis should use Web Worker');

    default:
      throw new Error(`Unknown provider: ${provider}`);
  }
}