// ==========================================
// AUDIO UTILITIES - Web Audio API helpers
// ==========================================

/**
 * Extract audio from video blob
 * Returns AudioBuffer for further processing
 */
export async function extractAudioFromVideo(videoBlob: Blob): Promise<AudioBuffer> {
  const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
  
  const arrayBuffer = await videoBlob.arrayBuffer();
  const audioBuffer = await audioContext.decodeAudioData(arrayBuffer);
  
  return audioBuffer;
}

/**
 * Create MediaRecorder for capturing canvas + audio
 * Used for video export
 */
export function createMediaRecorder(
  canvas: HTMLCanvasElement,
  audioContext: AudioContext,
  options: { mimeType?: string; bitrate?: number } = {}
): MediaRecorder {
  const stream = canvas.captureStream(30); // 30 fps
  
  // Add audio track from audio context
  const destination = audioContext.createMediaStreamDestination();
  audioContext.destination.connect(destination);
  
  // Add audio tracks to video stream
  destination.stream.getAudioTracks().forEach(track => {
    stream.addTrack(track);
  });
  
  const mimeType = options.mimeType || 'video/webm;codecs=vp9,opus';
  const recorder = new MediaRecorder(stream, { mimeType, videoBitsPerSecond: options.bitrate });
  
  return recorder;
}

/**
 * Check if MediaRecorder is supported with given mime type
 */
export function isMediaRecorderSupported(mimeType: string = 'video/webm;codecs=vp9,opus'): boolean {
  if (typeof MediaRecorder === 'undefined') return false;
  return MediaRecorder.isTypeSupported(mimeType);
}

/**
 * Check browser capabilities for export
 */
export function checkExportCapabilities(): {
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