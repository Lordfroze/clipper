<!-- Header.svelte - Top Navigation Bar -->
<script lang="ts">
  import { uiStore } from '../stores';
  import { videoStore } from '../stores';
</script>

<header class="bg-slate-900 border-b border-slate-800 px-4 py-3 flex items-center justify-between sticky top-0 z-30">
  <div class="flex items-center gap-3">
    <div class="w-9 h-9 rounded-xl bg-brand flex items-center justify-center text-white shadow-lg shadow-brand/20">
      <i class="ph-bold ph-scissors text-xl"></i>
    </div>
    <div>
      <h1 class="font-bold text-base sm:text-lg text-white tracking-tight flex items-center gap-2">
        Yogatama Clip <span class="text-xs font-semibold px-2 py-0.5 rounded-md bg-brand/20 text-brand border border-brand/30">9:16</span>
      </h1>
      <p class="text-xs text-slate-400 hidden sm:block">Client-Side Vertical Video Clipper &amp; Caption Studio</p>
    </div>
  </div>

  <!-- Global Status Badge & Top Quick Export (Desktop) -->
  <div class="flex items-center gap-3">
    <div class="status-badge hidden sm:flex" class:idle={!videoStore.videoLoaded && !uiStore.isExporting} class:ready={videoStore.videoLoaded && !uiStore.isExporting} class:busy={uiStore.isExporting}>
      <span class="status-dot" class:idle={!videoStore.videoLoaded && !uiStore.isExporting} class:ready={videoStore.videoLoaded && !uiStore.isExporting} class:busy={uiStore.isExporting}></span>
      <span class="status-text">
        {#if uiStore.isExporting}
          Merender Video...
        {:else if videoStore.videoLoaded}
          Siap Diedit
        {:else}
          Menunggu Video
        {/if}
      </span>
    </div>
    <button
      onclick={() => uiStore.openExportModal()}
      disabled={!videoStore.videoLoaded}
      class="hidden lg:flex btn-primary px-4 py-2 text-sm"
    >
      <i class="ph-bold ph-lightning"></i>
      <span>Pangkas &amp; Unduh</span>
    </button>
  </div>
</header>