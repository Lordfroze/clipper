<!-- PreviewArea.svelte - 9:16 Canvas Preview with Playback Controls -->
<script lang="ts">
  import { onMount, onDestroy } from 'svelte';
  import { videoStore } from '../stores';
  import { captionStore } from '../stores';
  import { uiStore } from '../stores';
  import { renderFrame, createRenderLoop, formatTime, type RenderContext } from '../utils';
  import type { ExportSettings, SafeZoneSettings } from '../types';
  import { SAFE_ZONE_DEFAULTS } from '../types';

  // Refs - use the sourceVideo from App.svelte
  let canvasEl: HTMLCanvasElement;
  let emptyOverlay: HTMLDivElement;
  let videoEl: HTMLVideoElement | null = null;
  let ctx: CanvasRenderingContext2D | null = null;
  let renderLoopStop: (() => void) | null = null;
  let seekRAF: number | null = null;

  // Local state
  let isSeeking = false;

  // Export settings
  const EXPORT_SETTINGS: ExportSettings = {
    width: 1080,
    height: 1920,
    fps: 30,
    bitrate: 6_000_000,
    mimeType: 'video/webm;codecs=vp9,opus',
  };

  const SAFE_ZONE: SafeZoneSettings = { ...SAFE_ZONE_DEFAULTS };

  onMount(() => {
    if (canvasEl) {
      ctx = canvasEl.getContext('2d', { alpha: false });
    }

    if (videoEl) {
      // Register video element with store for trim current time buttons
      videoStore.registerVideoElement(videoEl);

      // FIRST: Add event listeners BEFORE setting src
      videoEl.addEventListener('loadedmetadata', handleLoadedMetadata);
      videoEl.addEventListener('timeupdate', handleTimeUpdate);
      videoEl.addEventListener('play', handlePlay);
      videoEl.addEventListener('pause', handlePause);
      videoEl.addEventListener('seeked', handleSeeked);
      videoEl.addEventListener('error', handleVideoError);

      // THEN: Apply objectUrl to video src if available
      if (videoStore.objectUrl && videoEl.src !== videoStore.objectUrl) {
        videoEl.src = videoStore.objectUrl;
        videoEl.load();
      }

      // If metadata already loaded (e.g. from cached video), handle it
      if (videoEl.readyState >= 1) { // HAVE_METADATA
        handleLoadedMetadata();
      }
    }

    // Start render loop only after video metadata is loaded
    if (ctx && videoStore.videoLoaded) {
      renderLoopStop = createRenderLoop(getRenderContext);
    }
  });

  // Start/stop render loop based on videoLoaded state
  $effect(() => {
    if (videoStore.videoLoaded && ctx && !renderLoopStop) {
      renderLoopStop = createRenderLoop(getRenderContext);
    } else if (!videoStore.videoLoaded && renderLoopStop) {
      renderLoopStop();
      renderLoopStop = null;
    }
  });

  // Watch for objectUrl changes and apply to video element
  $effect(() => {
    if (videoEl && videoStore.objectUrl && videoEl.src !== videoStore.objectUrl) {
      videoEl.src = videoStore.objectUrl;
      videoEl.load();
      // If metadata already loaded, handle it immediately
      if (videoEl.readyState >= 1) {
        handleLoadedMetadata();
      }
    }
  });

  // Handle case where video element becomes available after mount (e.g. navigation)
  $effect(() => {
    if (!videoEl) {
      const el = document.getElementById('sourceVideo') as HTMLVideoElement;
      if (el) {
        videoEl = el;
        // Register and set up listeners
        videoStore.registerVideoElement(videoEl);
        videoEl.addEventListener('loadedmetadata', handleLoadedMetadata);
        videoEl.addEventListener('timeupdate', handleTimeUpdate);
        videoEl.addEventListener('play', handlePlay);
        videoEl.addEventListener('pause', handlePause);
        videoEl.addEventListener('seeked', handleSeeked);
        videoEl.addEventListener('error', handleVideoError);
        // Apply objectUrl if available
        if (videoStore.objectUrl && videoEl.src !== videoStore.objectUrl) {
          videoEl.src = videoStore.objectUrl;
          videoEl.load();
        }
        if (videoEl.readyState >= 1) {
          handleLoadedMetadata();
        }
      }
    }
  });

  onDestroy(() => {
    if (videoEl) {
      videoEl.removeEventListener('loadedmetadata', handleLoadedMetadata);
      videoEl.removeEventListener('timeupdate', handleTimeUpdate);
      videoEl.removeEventListener('play', handlePlay);
      videoEl.removeEventListener('pause', handlePause);
      videoEl.removeEventListener('seeked', handleSeeked);
      videoEl.removeEventListener('error', handleVideoError);
    }
    if (renderLoopStop) renderLoopStop();
    if (seekRAF) cancelAnimationFrame(seekRAF);
  });

  function getRenderContext(): RenderContext {
    return {
      canvas: canvasEl!,
      video: videoEl!,
      videoMetadata: videoStore.metadata,
      trim: videoStore.trim,
      crop: videoStore.crop,
      caption: captionStore.caption,
      outline: captionStore.outline,
      background: captionStore.background,
      position: captionStore.position,
      safeZone: SAFE_ZONE,
      exportSettings: EXPORT_SETTINGS,
      showSafeZone: uiStore.showSafeZone,
      isExporting: uiStore.isExporting,
      currentTime: videoStore.currentTime,
    };
  }

  function handleLoadedMetadata() {
    if (!videoEl) return;

    videoStore.metadata = {
      fileName: videoStore.metadata?.fileName || 'video',
      duration: videoEl.duration,
      width: videoEl.videoWidth,
      height: videoEl.videoHeight,
      fileSize: videoStore.metadata?.fileSize || 0,
      fileType: videoStore.metadata?.fileType || '',
    };

    videoStore.videoLoaded = true;

    // Initialize trim to full duration (max 60s)
    const maxEnd = Math.min(videoEl.duration, 60);
    videoStore.trim = { start: 0, end: maxEnd };
    videoStore.validateTrim();

    // Enable controls
    emptyOverlay?.classList.add('hidden');

    // Seek to 0.05s to render first frame
    videoEl.currentTime = 0.05;

    uiStore.showNotification('Video Berhasil Dimuat', 'Atur posisi crop 9:16, potong durasi, dan tambahkan caption Anda.', 'success');
  }

  function handleTimeUpdate() {
    if (!videoEl || uiStore.isExporting) return;

    const current = videoEl.currentTime;
    videoStore.currentTime = current;

    // Update seek slider (throttled)
    if (!isSeeking) {
      // The slider will be updated via binding
    }

    // Auto-stop at trimEnd when previewing clip
    if (uiStore.isPreviewingClip && current >= videoStore.trim.end) {
      pauseVideo();
      videoEl.currentTime = videoStore.trim.end;
      uiStore.setPreviewingClip(false);
      uiStore.showNotification('Preview Clip Selesai', '', 'info');
    }
  }

  function handlePlay() {
    videoStore.isPlaying = true;
  }

  function handlePause() {
    videoStore.isPlaying = false;
  }

  function handleSeeked() {
    isSeeking = false;
  }

  function handleVideoError() {
    uiStore.showNotification('Error Video', 'Browser tidak dapat memutar format video ini.', 'error');
  }

  function togglePlayPause() {
    if (!videoStore.videoLoaded) return;
    if (videoEl.paused) {
      videoEl.play();
    } else {
      pauseVideo();
    }
  }

  function pauseVideo() {
    uiStore.setPreviewingClip(false);
    videoEl?.pause();
  }

  function handleSeekInput(event: Event) {
    if (!videoStore.videoLoaded || !videoEl) return;
    const target = event.target as HTMLInputElement;
    const time = parseFloat(target.value);
    isSeeking = true;
    uiStore.setPreviewingClip(false);
    videoEl.currentTime = time;
    videoStore.currentTime = time;
  }

  function startPreviewClip() {
    if (!videoStore.videoLoaded || !videoStore.validateTrim()) {
      uiStore.showNotification('Durasi Trim Tidak Valid', 'Periksa waktu mulai dan selesai.', 'error');
      return;
    }
    uiStore.setPreviewingClip(true);
    videoEl.currentTime = videoStore.trim.start;
    videoEl.play();
    uiStore.showNotification('Memutar Preview Clip...', '', 'info');
  }

  function setTrimStartCurrent() {
    if (videoStore.videoLoaded) {
      videoStore.setTrimStart(videoEl.currentTime);
    }
  }

  function setTrimEndCurrent() {
    if (videoStore.videoLoaded) {
      videoStore.setTrimEnd(videoEl.currentTime);
    }
  }
</script>

<!-- MAIN PREVIEW AREA -->
<section class="order-1 lg:order-2 flex-1 bg-slate-950 flex flex-col items-center justify-between p-4 lg:p-6 relative border-b lg:border-b-0 border-slate-800">
  <!-- Top Preview Toolbar -->
  <div class="w-full max-w-xl flex items-center justify-between gap-2 mb-3">
    <div class="flex items-center gap-2">
      <button
        onclick={startPreviewClip}
        disabled={!videoStore.videoLoaded}
        class="btn-primary px-3.5 py-2 text-xs"
      >
        <i class="ph-fill ph-play-circle text-base"></i>
        <span>Preview Clip</span>
      </button>
    </div>

    <!-- Safe Zone Toggle -->
    <label class="flex items-center gap-2.5 cursor-pointer bg-slate-900 border border-slate-800 hover:border-slate-700 px-3 py-2 rounded-xl select-none transition-colors">
      <span class="text-xs font-medium text-slate-300 flex items-center gap-1.5">
        <i class="ph-bold ph-bounding-box text-brand"></i>
        Show Safe Zone
      </span>
      <div class="toggle-switch">
        <input
          type="checkbox"
          bind:checked={uiStore.showSafeZone}
          class="sr-only peer"
        />
        <div class="toggle-track"></div>
      </div>
    </label>
  </div>

  <!-- 9:16 Canvas Stage -->
  <div class="flex-1 w-full flex items-center justify-center my-auto overflow-hidden">
    <div class="canvas-wrapper relative bg-slate-900 rounded-2xl overflow-hidden shadow-2xl border border-slate-800 ring-1 ring-white/5 flex items-center justify-center">
      <!-- Output Resolution 1080x1920 -->
      <canvas
        bind:this={canvasEl}
        width="1080"
        height="1920"
        class="w-full h-full object-contain block bg-slate-950"
      ></canvas>

      <!-- Empty State Overlay -->
      <div
        bind:this={emptyOverlay}
        class="empty-canvas-overlay"
        class:hidden={videoStore.videoLoaded}
      >
        <div class="empty-canvas-icon">
          <i class="ph-duotone ph-film-strip text-3xl"></i>
        </div>
        <p class="text-sm font-semibold text-white">Canvas 9:16 (1080×1920)</p>
        <p class="text-xs text-slate-400 mt-1 max-w-[200px]">Upload video untuk mulai memotong &amp; menambahkan caption</p>
        <button
          onclick={() => document.getElementById('videoFileInput')?.click()}
          class="mt-4 px-4 py-2 rounded-xl btn-primary text-xs"
        >
          Pilih File Video
        </button>
      </div>
    </div>
  </div>

  <!-- Bottom Playback Controls -->
  <div class="w-full max-w-xl mt-3 bg-slate-900 border border-slate-800 rounded-2xl p-3 flex flex-col gap-2">
    <div class="flex items-center gap-3">
      <button
        onclick={togglePlayPause}
        disabled={!videoStore.videoLoaded}
        class="btn-icon"
        aria-label={videoStore.isPlaying ? 'Pause' : 'Play'}
      >
        <i class={videoStore.isPlaying ? 'ph-fill ph-pause text-lg' : 'ph-fill ph-play text-lg'}></i>
      </button>

      <div class="flex-1 flex flex-col gap-1">
        <input
          type="range"
          id="seekSlider"
          min="0"
          max={videoStore.metadata?.duration || 100}
          step="0.01"
          value={videoStore.currentTime}
          oninput={handleSeekInput}
          disabled={!videoStore.videoLoaded}
          class="w-full"
        />
      </div>

      <div class="text-xs font-mono text-slate-300 shrink-0 tabular-nums">
        <span class={videoStore.isPlaying ? 'text-white font-semibold' : 'text-white font-semibold'}>{formatTime(videoStore.currentTime)}</span>
        <span class="text-slate-500">/</span>
        <span>{videoStore.metadata ? formatTime(videoStore.metadata.duration) : '00:00.0'}</span>
      </div>
    </div>
  </div>
</section>