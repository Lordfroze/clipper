// ==========================================
// VIDEO STORE - Svelte 5 Runes
// ==========================================

import type {
  VideoMetadata,
  TrimRange,
  CropSettings,
  SafeZoneSettings,
  ExportSettings,
} from '../types';

import {
  DEFAULT_TRIM,
  DEFAULT_CROP,
  DEFAULT_EXPORT_SETTINGS,
  SAFE_ZONE_DEFAULTS,
} from '../types';

export interface VideoState {
  // Video file & metadata
  file: File | null;
  metadata: VideoMetadata | null;
  videoLoaded: boolean;
  objectUrl: string | null;

  // Trim
  trim: TrimRange;
  clipDuration: number;
  trimError: string | null;

  // Crop
  crop: CropSettings;

  // Safe Zone
  safeZone: SafeZoneSettings;

  // Export
  export: ExportSettings;

  // Playback
  currentTime: number;
  isPlaying: boolean;
  isPreviewingClip: boolean;

  // Validation
  validateTrim: () => boolean;
  setTrimStart: (value: number) => void;
  setTrimEnd: (value: number) => void;
  setTrimStartCurrent: () => void;
  setTrimEndCurrent: () => void;
  setCropPosition: (percent: number) => void;
  reset: () => void;
  registerVideoElement: (el: HTMLVideoElement) => void;
}

const initialTrim: TrimRange = { start: 0, end: 0 };
const initialCrop: CropSettings = { xPercent: 50 };

function createVideoStore(): VideoState {
  let file = $state<File | null>(null);
  let metadata = $state<VideoMetadata | null>(null);
  let videoLoaded = $state(false);
  let objectUrl = $state<string | null>(null);

  let trim = $state<TrimRange>({ ...initialTrim });
  let clipDuration = $state(0);
  let trimError = $state<string | null>(null);

  let crop = $state<CropSettings>({ ...initialCrop });

  let safeZone = $state<SafeZoneSettings>({ ...SAFE_ZONE_DEFAULTS });

  let exportSettings = $state<ExportSettings>({ ...DEFAULT_EXPORT_SETTINGS });

  let currentTime = $state(0);
  let isPlaying = $state(false);
  let isPreviewingClip = $state(false);

  // Reference to the video element (set by PreviewArea)
  let videoElement = $state<HTMLVideoElement | null>(null);

  const registerVideoElement = (el: HTMLVideoElement) => {
    videoElement = el;
  };

  const setTrimStartCurrent = () => {
    if (videoElement) {
      trim.start = videoElement.currentTime;
      validateTrim();
    }
  };

  const setTrimEndCurrent = () => {
    if (videoElement) {
      trim.end = videoElement.currentTime;
      validateTrim();
    }
  };

  // Derived
  const validateTrim = () => {
    const { start, end } = trim;
    const duration = metadata?.duration ?? 0;

    if (isNaN(start) || isNaN(end)) {
      trimError = 'Masukkan angka detik yang valid.';
      return false;
    }
    if (start < 0) {
      trimError = 'Waktu mulai tidak boleh negatif.';
      return false;
    }
    if (end > duration + 0.05) {
      trimError = `Waktu selesai tidak boleh melebihi durasi video (${duration.toFixed(1)}s).`;
      return false;
    }
    if (end <= start) {
      trimError = 'Waktu selesai harus lebih besar dari waktu mulai.';
      return false;
    }

    trimError = null;
    clipDuration = Math.max(0, end - start);
    return true;
  };

  const setTrimStart = (value: number) => {
    trim.start = value;
    validateTrim();
  };

  const setTrimEnd = (value: number) => {
    trim.end = value;
    validateTrim();
  };

  const setCropPosition = (percent: number) => {
    crop.xPercent = Math.max(0, Math.min(100, Math.round(percent)));
  };

  const reset = () => {
    if (objectUrl) {
      URL.revokeObjectURL(objectUrl);
    }
    file = null;
    metadata = null;
    videoLoaded = false;
    objectUrl = null;
    trim = { ...initialTrim };
    clipDuration = 0;
    trimError = null;
    crop = { ...initialCrop };
    currentTime = 0;
    isPlaying = false;
    isPreviewingClip = false;
  };

  return {
    get file() { return file; },
    set file(v) { file = v; },
    get metadata() { return metadata; },
    set metadata(v) { metadata = v; },
    get videoLoaded() { return videoLoaded; },
    set videoLoaded(v) { videoLoaded = v; },
    get objectUrl() { return objectUrl; },
    set objectUrl(v) { objectUrl = v; },
    get trim() { return trim; },
    set trim(v) { trim = v; },
    get clipDuration() { return clipDuration; },
    get trimError() { return trimError; },
    get crop() { return crop; },
    set crop(v) { crop = v; },
    get safeZone() { return safeZone; },
    set safeZone(v) { safeZone = v; },
    get export() { return exportSettings; },
    set export(v) { exportSettings = v; },
    get currentTime() { return currentTime; },
    set currentTime(v) { currentTime = v; },
    get isPlaying() { return isPlaying; },
    set isPlaying(v) { isPlaying = v; },
    get isPreviewingClip() { return isPreviewingClip; },
    set isPreviewingClip(v) { isPreviewingClip = v; },
    validateTrim,
    setTrimStart,
    setTrimEnd,
    setTrimStartCurrent,
    setTrimEndCurrent,
    setCropPosition,
    reset,
    registerVideoElement,
  };
}

export const videoStore = createVideoStore();