<!-- VideoTab.svelte - Video Input, Trimmer & Crop Framing -->
<script lang="ts">
  import { videoStore } from '../../stores';
  import { formatTime, formatBytes } from '../../utils';
  import RangeSlider from '../common/RangeSlider.svelte';
  import PresetButtons from '../common/PresetButtons.svelte';
  import type { FontFamilyValue } from '../../types';

  // Crop presets
  const cropPresets = [
    { value: 15, label: '👈 Kiri (15%)' },
    { value: 50, label: '👤 Tengah (50%)' },
    { value: 85, label: 'Kanan (85%) 👉' },
  ];

  // File input handling
  let fileInput: HTMLInputElement;

  function handleFileSelect(event: Event) {
    const target = event.target as HTMLInputElement;
    const file = target.files?.[0];
    if (file) {
      videoStore.file = file;
      loadVideo(file);
    }
    // Reset input to allow same file re-selection
    target.value = '';
  }

  function handleDragOver(event: DragEvent) {
    event.preventDefault();
    event.currentTarget?.classList.add('border-brand', 'bg-brand/10');
  }

  function handleDragLeave(event: DragEvent) {
    event.currentTarget?.classList.remove('border-brand', 'bg-brand/10');
  }

  function handleDrop(event: DragEvent) {
    event.preventDefault();
    event.currentTarget?.classList.remove('border-brand', 'bg-brand/10');
    const file = event.dataTransfer?.files[0];
    if (file) {
      videoStore.file = file;
      loadVideo(file);
    }
  }

  async function loadVideo(file: File) {
    if (!file.type.startsWith('video/') && !file.name.match(/\.(mp4|webm|mov|mkv)$/i)) {
      videoStore.showNotification('Format Tidak Didukung', 'Silakan unggah file video dengan format MP4, WebM, MOV, atau MKV.', 'error');
      return;
    }

    videoStore.setAppStatus?.('Memuat video...', 'busy');

    if (videoStore.objectUrl) {
      URL.revokeObjectURL(videoStore.objectUrl);
    }

    const fileURL = URL.createObjectURL(file);
    videoStore.objectUrl = fileURL;

    // We'll set metadata in the video element's onloadedmetadata
    // This is handled in PreviewArea where the video element lives
    // Here we just store the file info
    videoStore.metadata = {
      fileName: file.name,
      duration: 0,
      width: 0,
      height: 0,
      fileSize: file.size,
      fileType: file.type,
    };
  }

  function setTrimStartCurrent() {
    // This will be called from PreviewArea where we have access to video.currentTime
    videoStore.setTrimStartCurrent?.();
  }

  function setTrimEndCurrent() {
    videoStore.setTrimEndCurrent?.();
  }
</script>

<div class="space-y-6">
  <!-- 1. VIDEO INPUT -->
  <div class="space-y-3">
    <div class="flex items-center justify-between">
      <h2 class="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
        <i class="ph-fill ph-upload-simple text-brand"></i> Video Input
      </h2>
      <span class="text-[11px] text-slate-500">MP4, WebM, MOV, MKV</span>
    </div>

    <label
      bind:this={fileInput}
      for="videoFileInput"
      class="flex flex-col items-center justify-center w-full p-5 border-2 border-dashed border-slate-700 hover:border-brand rounded-2xl bg-slate-950/50 hover:bg-brand/5 transition-all cursor-pointer group drop-zone"
    >
      <input
        id="videoFileInput"
        type="file"
        accept="video/mp4,video/webm,video/quicktime,video/x-matroska,video/*"
        class="hidden"
        onchange={handleFileSelect}
        bind:this={fileInput}
      />
      <div class="drop-zone-icon">
        <i class="ph-bold ph-folder-open text-xl"></i>
      </div>
      <p class="text-xs sm:text-sm font-semibold text-white group-hover:text-brand transition-colors">
        Klik untuk pilih atau seret video ke sini
      </p>
      <p class="text-[11px] text-slate-400 mt-0.5">Diproses 100% lokal di browser Anda</p>
    </label>

    {#if videoStore.metadata}
      <div class="bg-slate-950 border border-slate-800 rounded-xl p-3.5 space-y-2 text-xs">
        <div class="flex items-center justify-between gap-2 pb-2 border-b border-slate-800/80">
          <span class="text-slate-400">Nama File</span>
          <span class="font-semibold text-white truncate max-w-[210px]">{videoStore.metadata.fileName}</span>
        </div>
        <div class="grid grid-cols-3 gap-2 pt-0.5">
          <div class="meta-item">
            <span class="meta-label">Durasi</span>
            <span class="meta-value">{videoStore.metadata.duration > 0 ? formatTime(videoStore.metadata.duration) : 'Loading...'}</span>
          </div>
          <div class="meta-item">
            <span class="meta-label">Resolusi</span>
            <span class="meta-value">{videoStore.metadata.width > 0 ? `${videoStore.metadata.width}×${videoStore.metadata.height}` : 'Loading...'}</span>
          </div>
          <div class="meta-item">
            <span class="meta-label">Ukuran</span>
            <span class="meta-value">{formatBytes(videoStore.metadata.fileSize)}</span>
          </div>
        </div>
      </div>
    {/if}
  </div>

  <!-- 2. VIDEO TRIMMER -->
  <div class="space-y-3 pt-4 border-t border-slate-800">
    <div class="flex items-center justify-between">
      <h2 class="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
        <i class="ph-fill ph-scissors text-brand"></i> Video Trimmer
      </h2>
      <span class="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-brand/15 text-brand border border-brand/30">
        Durasi Clip: <span class="font-mono">{videoStore.clipDuration.toFixed(1)}s</span>
      </span>
    </div>

    <div class="grid grid-cols-2 gap-3">
      <div class="card-bordered focus-within:border-brand">
        <div class="flex items-center justify-between mb-1">
          <label for="trimStartInput" class="label-sm">Mulai (Detik)</label>
          <button type="button" onclick={setTrimStartCurrent} class="text-[10px] text-brand hover:underline font-semibold">Set Saat Ini</button>
        </div>
        <input
          type="number"
          id="trimStartInput"
          min="0"
          step="0.1"
          bind:value={videoStore.trim.start}
          oninput={() => videoStore.setTrimStart(videoStore.trim.start)}
          class="input-base"
          placeholder="0.0"
        />
      </div>

      <div class="card-bordered focus-within:border-brand">
        <div class="flex items-center justify-between mb-1">
          <label for="trimEndInput" class="label-sm">Selesai (Detik)</label>
          <button type="button" onclick={setTrimEndCurrent} class="text-[10px] text-brand hover:underline font-semibold">Set Saat Ini</button>
        </div>
        <input
          type="number"
          id="trimEndInput"
          min="0"
          step="0.1"
          bind:value={videoStore.trim.end}
          oninput={() => videoStore.setTrimEnd(videoStore.trim.end)}
          class="input-base"
          placeholder="0.0"
        />
      </div>
    </div>

    {#if videoStore.trimError}
      <p class="text-xs text-red-400 flex items-center gap-1">
        <i class="ph-fill ph-warning-circle"></i> <span>{videoStore.trimError}</span>
      </p>
    {/if}
  </div>

  <!-- 3. CROP & SMART FRAMING -->
  <div class="space-y-3 pt-4 border-t border-slate-800">
    <div class="flex items-center justify-between">
      <h2 class="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
        <i class="ph-fill ph-crop text-brand"></i> Crop & Smart Framing
      </h2>
      <span class="text-xs font-mono font-bold text-brand">{videoStore.crop.xPercent}%</span>
    </div>

    <div class="card">
      <RangeSlider
        value={videoStore.crop.xPercent}
        min={0}
        max={100}
        step={1}
        onChange={videoStore.setCropPosition}
      />

      <PresetButtons
        options={cropPresets}
        selectedValue={videoStore.crop.xPercent}
        onSelect={videoStore.setCropPosition}
        variant="crop"
      />
    </div>
  </div>
</div>