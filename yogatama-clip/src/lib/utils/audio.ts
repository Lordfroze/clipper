// ==========================================
// AUDIO UTILITIES - Web Audio API based extraction
// ==========================================

import type { AudioExtractWorkerInput, AudioExtractWorkerOutput } from '../types';

/**
 * Extract audio from video element using Web Audio API
 * Returns a Blob (WebM/Opus) containing only the audio from the specified time range
 */
export async function extractAudioFromVideo(
  video: HTMLVideoElement,
  startTime: number,
  endTime: number,
  onProgress?: (progress: number) => void
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const source = audioCtx.createMediaElementSource(video);
      const dest = audioCtx.createMediaStreamDestination();

      // Connect to both recorder destination AND speakers (for monitoring)
      source.connect(dest);
      source.connect(audioCtx.destination);

      const recorder = new MediaRecorder(dest.stream, {
        mimeType: 'audio/webm;codecs=opus',
      });

      const chunks: BlobPart[] = [];
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunks.push(e.data);
      };

      recorder.onstop = () => {
        const blob = new Blob(chunks, { type: 'audio/webm' });
        audioCtx.close().catch(() => {}); // Ignore close errors
        resolve(blob);
      };

      recorder.onerror = (err) => {
        audioCtx.close().catch(() => {});
        reject(new Error(`MediaRecorder error: ${err}`));
      };

      // Seek to start time
      video.currentTime = startTime;

      const onSeeked = () => {
        video.removeEventListener('seeked', onSeeked);
        recorder.start(100); // Collect data every 100ms

        // Play video
        video.play().catch(reject);

        // Monitor progress
        const checkProgress = setInterval(() => {
          if (video.currentTime >= endTime || video.ended) {
            clearInterval(checkProgress);
            video.pause();
            recorder.stop();
          } else if (onProgress) {
            const progress = ((video.currentTime - startTime) / (endTime - startTime)) * 100;
            onProgress(Math.min(100, progress));
          }
        }, 100);
      };

      video.addEventListener('seeked', onSeeked);
    } catch (err) {
      reject(err);
    }
  });
}

/**
 * Extract audio from a video Blob (for worker usage)
 * Creates a temporary video element, extracts audio, returns Blob
 */
export async function extractAudioFromBlob(
  videoBlob: Blob,
  startTime: number,
  endTime: number,
  onProgress?: (progress: number) => void
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(videoBlob);
    const video = document.createElement('video');
    video.src = url;
    video.muted = true; // Don't play audio during extraction
    video.preload = 'metadata';
    video.crossOrigin = 'anonymous';

    video.onloadedmetadata = () => {
      extractAudioFromVideo(video, startTime, endTime, onProgress)
        .then((blob) => {
          URL.revokeObjectURL(url);
          resolve(blob);
        })
        .catch((err) => {
          URL.revokeObjectURL(url);
          reject(err);
        });
    };

    video.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Failed to load video blob'));
    };
  });
}

/**
 * Get supported MIME type for MediaRecorder
 */
export function getSupportedMimeType(): string {
  const types = [
    'video/webm;codecs=vp9,opus',
    'video/webm;codecs=vp8,opus',
    'video/webm;codecs=h264,opus',
    'video/webm',
  ];

  for (const type of types) {
    if (MediaRecorder.isTypeSupported(type)) {
      return type;
    }
  }
  return '';
}

/**
 * Check if browser supports required APIs
 */
export function checkBrowserSupport(): {
  mediaRecorder: boolean;
  canvasCapture: boolean;
  webAudio: boolean;
  webGPU: boolean;
} {
  return {
    mediaRecorder: typeof MediaRecorder !== 'undefined',
    canvasCapture: typeof HTMLCanvasElement.prototype.captureStream === 'function',
    webAudio: typeof AudioContext !== 'undefined' || typeof (window as any).webkitAudioContext !== 'undefined',
    webGPU: 'gpu' in navigator,
  };
}

/**
 * Format bytes to human readable string
 */
export function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}