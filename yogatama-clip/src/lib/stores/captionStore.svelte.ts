// ==========================================
// CAPTION STORE - Svelte 5 Runes
// ==========================================

import type {
  CaptionSettings,
  OutlineSettings,
  BackgroundSettings,
  PositionSettings,
  BackgroundMode,
  FontFamilyValue,
} from '../types';

import {
  DEFAULT_CAPTION,
  DEFAULT_OUTLINE,
  DEFAULT_BACKGROUND,
  DEFAULT_POSITION,
  FONT_FAMILIES,
} from '../types';

export interface CaptionState {
  // Caption Text & Typography
  caption: CaptionSettings;
  fontFamilies: readonly { value: FontFamilyValue; label: string }[];
  setFontFamily: (value: FontFamilyValue) => void;
  setFontSize: (value: number) => void;
  setFontColor: (value: string) => void;
  setTextAlign: (value: 'left' | 'center' | 'right') => void;
  setCaptionText: (value: string) => void;
  clearCaption: () => void;

  // Outline
  outline: OutlineSettings;
  setOutlineSize: (value: number) => void;
  setOutlineColor: (value: string) => void;

  // Background
  background: BackgroundSettings;
  setBackgroundMode: (mode: BackgroundMode) => void;
  setBackgroundColor: (value: string) => void;
  setBackgroundOpacity: (value: number) => void; // 0-100

  // Position & Width
  position: PositionSettings;
  setPositionX: (value: number) => void;
  setPositionY: (value: number) => void;
  setWidthPercent: (value: number) => void;

  // Presets
  applyVerticalPreset: (preset: 'top' | 'center' | 'bottom') => void;

  // Reset
  reset: () => void;
}

function createCaptionStore(): CaptionState {
  let caption = $state<CaptionSettings>({ ...DEFAULT_CAPTION });
  let outline = $state<OutlineSettings>({ ...DEFAULT_OUTLINE });
  let background = $state<BackgroundSettings>({ ...DEFAULT_BACKGROUND });
  let position = $state<PositionSettings>({ ...DEFAULT_POSITION });

  const fontFamilies = FONT_FAMILIES;

  const setFontFamily = (value: FontFamilyValue) => {
    caption.fontFamily = value;
  };

  const setFontSize = (value: number) => {
    caption.fontSize = Math.max(24, Math.min(120, Math.round(value)));
  };

  const setFontColor = (value: string) => {
    caption.fontColor = value.toUpperCase();
  };

  const setTextAlign = (value: 'left' | 'center' | 'right') => {
    caption.textAlign = value;
  };

  const setCaptionText = (value: string) => {
    caption.text = value;
  };

  const clearCaption = () => {
    caption.text = '';
  };

  const setOutlineSize = (value: number) => {
    outline.size = Math.max(0, Math.min(15, Math.round(value)));
  };

  const setOutlineColor = (value: string) => {
    outline.color = value.toUpperCase();
  };

  const setBackgroundMode = (mode: BackgroundMode) => {
    background.mode = mode;
  };

  const setBackgroundColor = (value: string) => {
    background.color = value.toUpperCase();
  };

  const setBackgroundOpacity = (value: number) => {
    background.opacity = Math.max(0, Math.min(100, Math.round(value))) / 100;
  };

  const setPositionX = (value: number) => {
    position.xPercent = Math.max(10, Math.min(90, Math.round(value)));
  };

  const setPositionY = (value: number) => {
    position.yPercent = Math.max(12, Math.min(88, Math.round(value)));
  };

  const setWidthPercent = (value: number) => {
    position.widthPercent = Math.max(40, Math.min(92, Math.round(value)));
  };

  const applyVerticalPreset = (preset: 'top' | 'center' | 'bottom') => {
    const presets = { top: 22, center: 50, bottom: 74 };
    position.yPercent = presets[preset];
  };

  const reset = () => {
    caption = { ...DEFAULT_CAPTION };
    outline = { ...DEFAULT_OUTLINE };
    background = { ...DEFAULT_BACKGROUND };
    position = { ...DEFAULT_POSITION };
  };

  return {
    get caption() { return caption; },
    get fontFamilies() { return fontFamilies; },
    get outline() { return outline; },
    get background() { return background; },
    get position() { return position; },
    setFontFamily,
    setFontSize,
    setFontColor,
    setTextAlign,
    setCaptionText,
    clearCaption,
    setOutlineSize,
    setOutlineColor,
    setBackgroundMode,
    setBackgroundColor,
    setBackgroundOpacity,
    setPositionX,
    setPositionY,
    setWidthPercent,
    applyVerticalPreset,
    reset,
  };
}

export const captionStore = createCaptionStore();