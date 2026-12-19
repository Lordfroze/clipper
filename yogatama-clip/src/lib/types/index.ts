// ==========================================
// TYPE DEFINITIONS
// ==========================================

// Video & Trim
export interface VideoMetadata {
  fileName: string;
  duration: number;
  width: number;
  height: number;
  fileSize: number;
  fileType: string;
}

export interface TrimRange {
  start: number;
  end: number;
}

// Crop & Framing
export interface CropSettings {
  xPercent: number; // 0-100 (left to right)
}

// Caption & Typography
export interface CaptionSettings {
  text: string;
  fontFamily: string;
  fontSize: number;
  fontColor: string;
  textAlign: 'left' | 'center' | 'right';
}

export const FONT_FAMILIES = [
  { value: 'Inter', label: 'Inter (Modern Clean)' },
  { value: 'Poppins', label: 'Poppins (Bold Creator)' },
  { value: 'Montserrat', label: 'Montserrat (Geometric)' },
  { value: 'Roboto', label: 'Roboto (Neutral)' },
  { value: 'Bebas Neue', label: 'Bebas Neue (Tall Impact)' },
  { value: 'Anton', label: 'Anton (Heavy Headline)' },
  { value: 'Arial', label: 'Arial (Classic)' },
  { value: 'Impact', label: 'Impact (Meme / Hook)' },
] as const;

export type FontFamilyValue = typeof FONT_FAMILIES[number]['value'];

// Outline / Stroke
export interface OutlineSettings {
  size: number; // 0-15px
  color: string;
}

// Background
export type BackgroundMode = 'none' | 'solid' | 'semi';

export interface BackgroundSettings {
  mode: BackgroundMode;
  color: string;
  opacity: number; // 0-1
}

// Position & Wrapping
export interface PositionSettings {
  xPercent: number; // 10-90%
  yPercent: number; // 12-88%
  widthPercent: number; // 40-92%
}

// Safe Zone
export interface SafeZoneSettings {
  enabled: boolean;
  top: number;
  bottom: number;
  right: number;
  left: number;
}

// Export
export interface ExportSettings {
  width: number;
  height: number;
  fps: number;
  bitrate: number;
  mimeType: string;
}

export const DEFAULT_EXPORT_SETTINGS: ExportSettings = {
  width: 1080,
  height: 1920,
  fps: 30,
  bitrate: 6_000_000, // 6 Mbps
  mimeType: 'video/webm;codecs=vp9,opus',
};

// AI Pipeline
export interface TranscriptSegment {
  start: number;
  end: number;
  text: string;
}

export interface InterestingClip {
  start: number;
  end: number;
  score: number; // 0-1
  reason: string;
  suggestedTitle: string;
}

export interface AIPipelineState {
  // Step 1: Audio Extraction
  audioBlob: Blob | null;
  audioExtracting: boolean;
  audioExtractProgress: number;
  audioExtractError: string | null;

  // Step 2: Transcription
  transcript: TranscriptSegment[];
  transcribing: boolean;
  transcriptProgress: number;
  transcriptError: string | null;
  whisperModel: 'tiny' | 'base';

  // Step 3: Analysis
  interestingClips: InterestingClip[];
  analyzing: boolean;
  analysisError: string | null;
  llmProvider: 'groq' | 'openrouter' | 'openai' | 'ollama' | 'local';
  apiKey: string;
  ollamaUrl: string;
  ollamaModel: string;
}

// Export Queue
export interface QueuedClip {
  id: string;
  clip: InterestingClip;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  progress: number;
  blob: Blob | null;
  error: string | null;
  createdAt: number;
  startedAt: number | null;
  completedAt: number | null;
}

export interface ExportQueueState {
  queue: QueuedClip[];
  concurrency: number; // 1-3
  isProcessing: boolean;
}

// Notification
export type NotificationType = 'info' | 'success' | 'error';

export interface Notification {
  id: string;
  title: string;
  message: string;
  type: NotificationType;
  duration?: number;
}

// UI State
export interface UIState {
  activeTab: 'video' | 'caption' | 'style' | 'ai';
  showSafeZone: boolean;
  isPreviewingClip: boolean;
  isExporting: boolean;
  exportModalOpen: boolean;
  notifications: Notification[];
}

// Complete App State (for reference)
export interface AppState {
  video: VideoMetadata | null;
  videoLoaded: boolean;
  trim: TrimRange;
  crop: CropSettings;
  caption: CaptionSettings;
  outline: OutlineSettings;
  background: BackgroundSettings;
  position: PositionSettings;
  safeZone: SafeZoneSettings;
  export: ExportSettings;
  ai: AIPipelineState;
  exportQueue: ExportQueueState;
  ui: UIState;
}

// Worker Messages
export interface WorkerMessage<T = unknown> {
  type: string;
  payload: T;
}

export interface TranscribeWorkerInput {
  audio: Blob;
  language: string;
  model: 'tiny' | 'base';
}

export interface TranscribeWorkerProgress {
  progress: number;
}

export interface TranscribeWorkerOutput {
  segments: TranscriptSegment[];
}

export interface AudioExtractWorkerInput {
  videoBlob: Blob;
  startTime: number;
  endTime: number;
}

export interface AudioExtractWorkerOutput {
  audioBlob: Blob;
}

export interface RenderWorkerInput {
  frames: OffscreenCanvas[];
  audioTrack: MediaStreamTrack;
  settings: ExportSettings;
}

export interface RenderWorkerProgress {
  progress: number;
  elapsed: number;
  total: number;
}

export interface RenderWorkerOutput {
  videoBlob: Blob;
}

// Constants
export const SAFE_ZONE_DEFAULTS: SafeZoneSettings = {
  enabled: true,
  top: 220,
  bottom: 440,
  right: 170,
  left: 60,
};

export const DEFAULT_TRIM: TrimRange = { start: 0, end: 0 };
export const DEFAULT_CROP: CropSettings = { xPercent: 50 };
export const DEFAULT_CAPTION: CaptionSettings = {
  text: 'Ini alasan kenapa fitur ini sangat berguna untuk content creator.',
  fontFamily: 'Inter',
  fontSize: 56,
  fontColor: '#FFFFFF',
  textAlign: 'center',
};
export const DEFAULT_OUTLINE: OutlineSettings = { size: 6, color: '#000000' };
export const DEFAULT_BACKGROUND: BackgroundSettings = { mode: 'semi', color: '#000000', opacity: 0.65 };
export const DEFAULT_POSITION: PositionSettings = { xPercent: 50, yPercent: 74, widthPercent: 82 };

export const DEFAULT_AI_STATE: AIPipelineState = {
  audioBlob: null,
  audioExtracting: false,
  audioExtractProgress: 0,
  audioExtractError: null,
  transcript: [],
  transcribing: false,
  transcriptProgress: 0,
  transcriptError: null,
  whisperModel: 'tiny',
  interestingClips: [],
  analyzing: false,
  analysisError: null,
  llmProvider: 'groq',
  apiKey: '',
  ollamaUrl: 'http://localhost:11434',
  ollamaModel: 'qwen2.5:0.5b',
};

export const DEFAULT_EXPORT_QUEUE: ExportQueueState = {
  queue: [],
  concurrency: 1,
  isProcessing: false,
};

export const DEFAULT_UI_STATE: UIState = {
  activeTab: 'video',
  showSafeZone: true,
  isPreviewingClip: false,
  isExporting: false,
  exportModalOpen: false,
  notifications: [],
};