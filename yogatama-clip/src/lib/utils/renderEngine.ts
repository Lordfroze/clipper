// ==========================================
// RENDER ENGINE - Pure Canvas 2D Rendering Functions
// Extracted from original HTML, made pure and testable
// ==========================================

import type {
  VideoMetadata,
  TrimRange,
  CropSettings,
  CaptionSettings,
  OutlineSettings,
  BackgroundSettings,
  PositionSettings,
  SafeZoneSettings,
  ExportSettings,
  DEFAULT_EXPORT_SETTINGS,
  SAFE_ZONE_DEFAULTS,
} from '../types';

export interface RenderContext {
  canvas: HTMLCanvasElement | OffscreenCanvas;
  video: HTMLVideoElement;
  videoMetadata: VideoMetadata | null;
  trim: TrimRange;
  crop: CropSettings;
  caption: CaptionSettings;
  outline: OutlineSettings;
  background: BackgroundSettings;
  position: PositionSettings;
  safeZone: SafeZoneSettings;
  exportSettings: ExportSettings;
  showSafeZone: boolean;
  isExporting: boolean;
  currentTime: number;
}

/**
 * Format time in MM:SS.t format
 */
export function formatTime(seconds: number): string {
  if (isNaN(seconds) || seconds < 0) return '00:00.0';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  const tenths = Math.floor((seconds % 1) * 10);
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}.${tenths}`;
}

/**
 * Convert hex color to rgba string
 */
export function hexToRgba(hex: string, alpha: number): string {
  const cleanHex = hex.replace('#', '');
  const r = parseInt(cleanHex.slice(0, 2), 16);
  const g = parseInt(cleanHex.slice(2, 4), 16);
  const b = parseInt(cleanHex.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

/**
 * Wrap text to fit within maxWidth
 */
export function wrapTextLines(
  ctx: CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  if (!text || text.trim() === '') return [];
  const paragraphs = text.split('\n');
  const lines: string[] = [];

  paragraphs.forEach((paragraph) => {
    const words = paragraph.split(' ');
    let currentLine = '';

    for (let i = 0; i < words.length; i++) {
      const word = words[i];
      const testLine = currentLine ? `${currentLine} ${word}` : word;
      const metrics = ctx.measureText(testLine);

      if (metrics.width > maxWidth && currentLine !== '') {
        lines.push(currentLine);
        currentLine = word;
      } else {
        currentLine = testLine;
      }
    }
    lines.push(currentLine);
  });

  return lines;
}

/**
 * Calculate font weight based on font family
 */
export function getFontWeight(fontFamily: string): string {
  const heavyFonts = ['Anton', 'Bebas Neue', 'Impact'];
  return heavyFonts.includes(fontFamily) ? '400' : '800';
}

/**
 * Draw video frame with smart 9:16 crop (no stretching)
 */
export function drawVideoFrame(
  ctx: CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D,
  video: HTMLVideoElement,
  videoMetadata: VideoMetadata | null,
  crop: CropSettings,
  exportSettings: ExportSettings
): void {
  const { width: CW, height: CH } = exportSettings;

  if (!videoMetadata || video.readyState < 2) return;

  const vw = videoMetadata.width;
  const vh = videoMetadata.height;
  const targetAspect = CW / CH; // 0.5625 (9:16)
  const sourceAspect = vw / vh;

  let sx, sy, sWidth, sHeight;

  if (sourceAspect > targetAspect) {
    // Video wider than 9:16 (e.g., 16:9 landscape) -> crop left/right
    sHeight = vh;
    sWidth = vh * targetAspect;
    const maxOffsetX = vw - sWidth;
    sx = maxOffsetX * (crop.xPercent / 100);
    sy = 0;
  } else {
    // Video taller than 9:16 -> crop top/bottom proportionally
    sWidth = vw;
    sHeight = vw / targetAspect;
    sx = 0;
    sy = (vh - sHeight) * 0.5;
  }

  ctx.drawImage(video, sx, sy, sWidth, sHeight, 0, 0, CW, CH);
}

/**
 * Draw caption with background, outline, and text
 */
export function drawCaption(
  ctx: CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D,
  caption: CaptionSettings,
  outline: OutlineSettings,
  background: BackgroundSettings,
  position: PositionSettings,
  exportSettings: ExportSettings
): void {
  const { width: CW, height: CH } = exportSettings;
  const rawText = caption.text.trim();

  if (rawText.length === 0) return;

  ctx.save();

  const fontSize = caption.fontSize;
  const lineHeight = fontSize * 1.28;
  const maxTextWidth = CW * (position.widthPercent / 100);

  // Set font
  const fontWeight = getFontWeight(caption.fontFamily);
  ctx.font = `${fontWeight} ${fontSize}px "${caption.fontFamily}", sans-serif`;
  ctx.textBaseline = 'middle';

  const lines = wrapTextLines(ctx, rawText, maxTextWidth);

  // Calculate text block dimensions
  let widestLine = 0;
  lines.forEach((line) => {
    const w = ctx.measureText(line).width;
    if (w > widestLine) widestLine = w;
  });

  const padX = fontSize * 0.45;
  const padY = fontSize * 0.32;
  const totalTextHeight = lines.length * lineHeight;
  const boxWidth = widestLine + padX * 2;
  const boxHeight = totalTextHeight + padY * 2;

  // Calculate center position and clamp to safe margins
  let centerX = CW * (position.xPercent / 100);
  let centerY = CH * (position.yPercent / 100);

  const halfBoxW = boxWidth / 2;
  const halfBoxH = boxHeight / 2;
  const marginEdge = 32;

  centerX = Math.max(halfBoxW + marginEdge, Math.min(CW - halfBoxW - marginEdge, centerX));
  centerY = Math.max(halfBoxH + marginEdge, Math.min(CH - halfBoxH - marginEdge, centerY));

  const boxLeft = centerX - halfBoxW;
  const boxTop = centerY - halfBoxH;

  // Draw background
  if (background.mode !== 'none') {
    const alpha = background.mode === 'solid' ? 1.0 : background.opacity;
    ctx.fillStyle = hexToRgba(background.color, alpha);

    const radius = Math.min(24, fontSize * 0.35);
    ctx.beginPath();
    ctx.roundRect(boxLeft, boxTop, boxWidth, boxHeight, radius);
    ctx.fill();
  }

  // Draw text lines (outline + fill)
  ctx.textAlign = caption.textAlign;
  let textAnchorX = centerX;
  if (caption.textAlign === 'left') {
    textAnchorX = boxLeft + padX;
  } else if (caption.textAlign === 'right') {
    textAnchorX = boxLeft + boxWidth - padX;
  }

  const startY = boxTop + padY + lineHeight / 2;

  lines.forEach((line, index) => {
    const lineY = startY + index * lineHeight;

    // Stroke / Outline
    if (outline.size > 0) {
      ctx.lineJoin = 'round';
      ctx.miterLimit = 2;
      ctx.lineWidth = outline.size * 2; // *2 because stroke splits inside/outside path
      ctx.strokeStyle = outline.color;
      ctx.strokeText(line, textAnchorX, lineY);
    }

    // Fill Text
    ctx.fillStyle = caption.fontColor;
    ctx.fillText(line, textAnchorX, lineY);
  });

  ctx.restore();
}

/**
 * Draw safe zone overlay (preview only, not exported)
 */
export function drawSafeZone(
  ctx: CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D,
  safeZone: SafeZoneSettings,
  exportSettings: ExportSettings
): void {
  if (!safeZone.enabled) return;

  const { width: CW, height: CH } = exportSettings;
  const { top, bottom, right, left } = safeZone;

  ctx.save();

  // Shading danger areas (platform UI overlays)
  ctx.fillStyle = 'rgba(250, 111, 5, 0.12)';
  ctx.fillRect(0, 0, CW, top); // Top UI
  ctx.fillRect(0, CH - bottom, CW, bottom); // Bottom Caption/Music UI
  ctx.fillRect(CW - right, top, right, CH - top - bottom); // Right Action Icons

  // Safe zone boundary lines
  ctx.strokeStyle = 'rgba(250, 111, 5, 0.75)';
  ctx.lineWidth = 4;
  ctx.setLineDash([18, 14]);
  ctx.strokeRect(left, top, CW - left - right, CH - top - bottom);

  // Label
  ctx.setLineDash([]);
  ctx.fillStyle = 'rgba(250, 111, 5, 0.9)';
  ctx.font = '600 26px Inter, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('SAFE ZONE (Area Aman TikTok / Reels / Shorts)', left + 16, top + 38);

  ctx.restore();
}

/**
 * Clear canvas with background color
 */
export function clearCanvas(
  ctx: CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D,
  exportSettings: ExportSettings
): void {
  const { width: CW, height: CH } = exportSettings;
  ctx.fillStyle = '#020617'; // slate-950
  ctx.fillRect(0, 0, CW, CH);
}

/**
 * Main render function - draws complete frame
 */
export function renderFrame(context: RenderContext): void {
  const { canvas, ...params } = context;
  const ctx = canvas.getContext('2d', { alpha: false });
  if (!ctx) return;

  const exportSettings = params.exportSettings ?? DEFAULT_EXPORT_SETTINGS;
  const safeZone = params.safeZone ?? SAFE_ZONE_DEFAULTS;

  // 1. Clear background
  clearCanvas(ctx, exportSettings);

  // 2. Draw video with smart crop
  drawVideoFrame(ctx, params.video, params.videoMetadata, params.crop, exportSettings);

  // 3. Draw caption
  drawCaption(
    ctx,
    params.caption,
    params.outline,
    params.background,
    params.position,
    exportSettings
  );

  // 4. Draw safe zone (only in preview, not during export)
  const shouldDrawSafeZone = params.showSafeZone && !params.isExporting;
  if (shouldDrawSafeZone) {
    drawSafeZone(ctx, safeZone, exportSettings);
  }
}

/**
 * Create render loop for preview
 */
export function createRenderLoop(
  getContext: () => RenderContext,
  onFrame?: () => void
): () => void {
  let animationId: number;

  function loop() {
    const context = getContext();
    renderFrame(context);
    onFrame?.();
    animationId = requestAnimationFrame(loop);
  }

  animationId = requestAnimationFrame(loop);

  return () => {
    cancelAnimationFrame(animationId);
  };
}

/**
 * Export render tick - used during MediaRecorder export
 */
export function createExportRenderLoop(
  getContext: () => RenderContext,
  onProgress: (progress: number, elapsed: number, total: number) => void,
  onComplete: () => void,
  onError: (error: Error) => void
): () => void {
  let animationId: number;
  let cancelled = false;

  function tick() {
    if (cancelled) return;

    const context = getContext();
    const { video, trim, exportSettings } = context;
    const targetDuration = trim.end - trim.start;
    const currentPos = video.currentTime;
    const elapsed = Math.max(0, currentPos - trim.start);
    const progress = Math.min(100, (elapsed / targetDuration) * 100);

    onProgress(progress, elapsed, targetDuration);

    // Render WITHOUT safe zone
    renderFrame({ ...context, showSafeZone: false, isExporting: true });

    if (currentPos >= trim.end || video.ended) {
      onComplete();
      return;
    }

    animationId = requestAnimationFrame(tick);
  }

  animationId = requestAnimationFrame(tick);

  return () => {
    cancelled = true;
    cancelAnimationFrame(animationId);
  };
}