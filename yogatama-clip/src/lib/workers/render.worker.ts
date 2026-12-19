// ==========================================
// RENDER WORKER - OffscreenCanvas for Export
// Handles video rendering in background thread
// ==========================================

import type {
  RenderWorkerInput,
  RenderWorkerProgress,
  RenderWorkerOutput,
  WorkerMessage,
  ExportSettings,
} from '../types';
import { renderFrame, type RenderContext } from '../utils/renderEngine';

let animationId: number | null = null;
let cancelled = false;

self.onmessage = async (event: MessageEvent<WorkerMessage<RenderWorkerInput>>) => {
  const { type, payload } = event.data;

  if (type === 'RENDER_START') {
    cancelled = false;
    await startRender(payload);
  } else if (type === 'RENDER_CANCEL') {
    cancelled = true;
    if (animationId) {
      cancelAnimationFrame(animationId);
      animationId = null;
    }
  }
};

async function startRender(input: RenderWorkerInput) {
  const { frames, audioTrack, settings } = input;

  try {
    // Create OffscreenCanvas
    const canvas = new OffscreenCanvas(settings.width, settings.height);
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) throw new Error('Failed to get OffscreenCanvas context');

    // Create MediaRecorder for video
    const videoStream = canvas.captureStream(settings.fps);
    const combinedTracks = [...videoStream.getVideoTracks()];
    if (audioTrack) combinedTracks.push(audioTrack);

    const combinedStream = new MediaStream(combinedTracks);
    const mimeType = settings.mimeType || 'video/webm;codecs=vp9,opus';

    const recorder = new MediaRecorder(combinedStream, {
      mimeType,
      videoBitsPerSecond: settings.bitrate,
    });

    const chunks: BlobPart[] = [];
    recorder.ondataavailable = (e) => {
      if (e.data.size > 0) chunks.push(e.data);
    };

    const videoBlobPromise = new Promise<Blob>((resolve) => {
      recorder.onstop = () => {
        resolve(new Blob(chunks, { type: 'video/webm' }));
      };
    });

    recorder.start(100);

    const totalFrames = frames.length;
    const frameDuration = 1000 / settings.fps; // ms per frame
    let currentFrameIndex = 0;

    // Render loop
    function renderTick() {
      if (cancelled) {
        recorder.stop();
        return;
      }

      if (currentFrameIndex >= totalFrames) {
        recorder.stop();
        return;
      }

      const progress = (currentFrameIndex / totalFrames) * 100;
      const elapsed = (currentFrameIndex / settings.fps);

      // Send progress
      self.postMessage({
        type: 'RENDER_PROGRESS',
        payload: { progress, elapsed, total: totalFrames / settings.fps },
      } as WorkerMessage<RenderWorkerProgress>);

      // Draw frame
      const frame = frames[currentFrameIndex];
      ctx.drawImage(frame, 0, 0);

      currentFrameIndex++;

      // Schedule next frame
      animationId = requestAnimationFrame(renderTick);
    }

    // Start rendering
    animationId = requestAnimationFrame(renderTick);

    // Wait for completion
    const videoBlob = await videoBlobPromise;

    self.postMessage({
      type: 'RENDER_COMPLETE',
      payload: { videoBlob },
    } as WorkerMessage<RenderWorkerOutput>);
  } catch (error) {
    self.postMessage({
      type: 'RENDER_ERROR',
      payload: { error: error instanceof Error ? error.message : 'Render failed' },
    } as WorkerMessage<{ error: string }>);
  }
}

export {}; // Make this a module