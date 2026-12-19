// ==========================================
// AI PIPELINE STORE - Svelte 5 Runes
// ==========================================

import type {
  AIPipelineState,
  TranscriptSegment,
  InterestingClip,
} from '../types';

import {
  DEFAULT_AI_STATE,
} from '../types';

function createAIPipelineStore() {
  // Step 1: Audio Extraction
  let audioBlob = $state<Blob | null>(null);
  let audioExtracting = $state(false);
  let audioExtractProgress = $state(0);
  let audioExtractError = $state<string | null>(null);

  // Step 2: Transcription
  let transcript = $state<TranscriptSegment[]>([]);
  let transcribing = $state(false);
  let transcriptProgress = $state(0);
  let transcriptError = $state<string | null>(null);
  let whisperModel = $state<'tiny' | 'base'>('tiny');

  // Step 3: Analysis
  let interestingClips = $state<InterestingClip[]>([]);
  let analyzing = $state(false);
  let analysisError = $state<string | null>(null);

  // Settings
  let llmProvider = $state<'groq' | 'openrouter' | 'openai' | 'ollama' | 'local'>('groq');
  let apiKey = $state('');
  let ollamaUrl = $state('http://localhost:11434');
  let ollamaModel = $state('qwen2.5:0.5b');

  // Derived
  const hasTranscript = $derived(transcript.length > 0);
  const hasClips = $derived(interestingClips.length > 0);
  const topClips = $derived(
    [...interestingClips].filter((c) => c.score > 0.7).sort((a, b) => b.score - a.score).slice(0, 5)
  );
  const isProcessing = $derived(audioExtracting || transcribing || analyzing);

  // Actions
  const setAudioBlob = (blob: Blob | null) => {
    audioBlob = blob;
  };

  const setAudioExtracting = (value: boolean) => {
    audioExtracting = value;
    if (value) audioExtractProgress = 0;
  };

  const setAudioExtractProgress = (value: number) => {
    audioExtractProgress = Math.max(0, Math.min(100, value));
  };

  const setAudioExtractError = (error: string | null) => {
    audioExtractError = error;
    audioExtracting = false;
  };

  const setTranscript = (segments: TranscriptSegment[]) => {
    transcript = segments;
    transcribing = false;
    transcriptProgress = 100;
  };

  const setTranscribing = (value: boolean) => {
    transcribing = value;
    if (value) transcriptProgress = 0;
  };

  const setTranscriptProgress = (value: number) => {
    transcriptProgress = Math.max(0, Math.min(100, value));
  };

  const setTranscriptError = (error: string | null) => {
    transcriptError = error;
    transcribing = false;
  };

  const setWhisperModel = (model: 'tiny' | 'base') => {
    whisperModel = model;
  };

  const setInterestingClips = (clips: InterestingClip[]) => {
    interestingClips = clips;
    analyzing = false;
  };

  const setAnalyzing = (value: boolean) => {
    analyzing = value;
  };

  const setAnalysisError = (error: string | null) => {
    analysisError = error;
    analyzing = false;
  };

  const setLLMProvider = (provider: typeof llmProvider) => {
    llmProvider = provider;
  };

  const setAPIKey = (key: string) => {
    apiKey = key;
  };

  const setOllamaUrl = (url: string) => {
    ollamaUrl = url;
  };

  const setOllamaModel = (model: string) => {
    ollamaModel = model;
  };

  const resetPipeline = () => {
    audioBlob = null;
    audioExtracting = false;
    audioExtractProgress = 0;
    audioExtractError = null;
    transcript = [];
    transcribing = false;
    transcriptProgress = 0;
    transcriptError = null;
    interestingClips = [];
    analyzing = false;
    analysisError = null;
  };

  const resetAnalysis = () => {
    interestingClips = [];
    analyzing = false;
    analysisError = null;
  };

  return {
    // State getters
    get audioBlob() { return audioBlob; },
    get audioExtracting() { return audioExtracting; },
    get audioExtractProgress() { return audioExtractProgress; },
    get audioExtractError() { return audioExtractError; },
    get transcript() { return transcript; },
    get transcribing() { return transcribing; },
    get transcriptProgress() { return transcriptProgress; },
    get transcriptError() { return transcriptError; },
    get whisperModel() { return whisperModel; },
    get interestingClips() { return interestingClips; },
    get analyzing() { return analyzing; },
    get analysisError() { return analysisError; },
    get llmProvider() { return llmProvider; },
    get apiKey() { return apiKey; },
    get ollamaUrl() { return ollamaUrl; },
    get ollamaModel() { return ollamaModel; },

    // Derived
    get hasTranscript() { return hasTranscript; },
    get hasClips() { return hasClips; },
    get topClips() { return topClips; },
    get isProcessing() { return isProcessing; },

    // Actions
    setAudioBlob,
    setAudioExtracting,
    setAudioExtractProgress,
    setAudioExtractError,
    setTranscript,
    setTranscribing,
    setTranscriptProgress,
    setTranscriptError,
    setWhisperModel,
    setInterestingClips,
    setAnalyzing,
    setAnalysisError,
    setLLMProvider,
    setAPIKey,
    setOllamaUrl,
    setOllamaModel,
    resetPipeline,
    resetAnalysis,
  };
}

export const aiPipelineStore = createAIPipelineStore();