// ==========================================
// AUDIO EXTRACTION WORKER
// Extracts audio from video blob using Web Audio API
// ==========================================

import type { AudioExtractWorkerInput, AudioExtractWorkerOutput, WorkerMessage } from '../types';

self.onmessage = async (event: MessageEvent<WorkerMessage<AudioExtractWorkerInput>>) => {
  const { type, payload } = event.data;

  if (type !== 'EXTRACT_AUDIO') return;

  const { videoBlob, startTime, endTime } = payload;

  try {
    // Create video element from blob
    const url = URL.createObjectURL(videoBlob);
    const video = document.createElement('video');
    video.src = url;
    video.muted = true;
    video.preload = 'metadata';
    video.crossOrigin = 'anonymous';

    await new Promise<void>((resolve, reject) => {
      video.onloadedmetadata = () => resolve();
      video.onerror = () => reject(new Error('Failed to load video'));
      video.load();
    });

    // Extract audio using Web Audio API
    const audioCtx = new (self.AudioContext || (self as any).webkitAudioContext)();
    const source = audioCtx.createMediaElementSource(video);
    const dest = audioCtx.createMediaStreamDestination();

    source.connect(dest);
    // Note: Not connecting to audioCtx.destination in worker (no speakers)

    const recorder = new MediaRecorder(dest.stream, {
      mimeType: 'audio/webm;codecs=opus',
    });

    const chunks: BlobPart[] = [];
    recorder.ondataavailable = (e) => {
      if (e.data.size > 0) chunks.push(e.data);
    };

    const audioBlob = await new Promise<Blob>((resolve, reject) => {
      recorder.onstop = () => {
        const blob = new Blob(chunks, { type: 'audio/webm' });
        audioCtx.close().catch(() => {});
        URL.revokeObjectURL(url);
        resolve(blob);
      };
      recorder.onerror = (err) => {
        audioCtx.close().catch(() => {});
        URL.revokeObjectURL(url);
        reject(new Error(`MediaRecorder error: ${err}`));
      };

      // Seek and start recording
      video.currentTime = startTime;

      video.onseeked = () => {
        video.onseeked = null;
        recorder.start(100);
        video.play().catch(reject);

        // Monitor for end time
        const checkEnd = setInterval(() => {
          if (video.currentTime >= endTime || video.ended) {
            clearInterval(checkEnd);
            video.pause();
            recorder.stop();
          }
        }, 50);
      };
    });

    self.postMessage({
      type: 'AUDIO_EXTRACTED',
      payload: { audioBlob },
    } as WorkerMessage<AudioExtractWorkerOutput>);
  } catch (error) {
    self.postMessage({
      type: 'AUDIO_EXTRACT_ERROR',
      payload: { error: error instanceof Error ? error.message : 'Unknown error' },
    } as WorkerMessage<{ error: string }>);
  }
};

export {}; // Make this a module