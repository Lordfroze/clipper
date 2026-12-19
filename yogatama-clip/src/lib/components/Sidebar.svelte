<!-- Sidebar.svelte - Tab Navigation + Control Panels + Sticky Export -->
<script lang="ts">
  import { uiStore } from '../stores';
  import { videoStore } from '../stores';
  import VideoTab from './tabs/VideoTab.svelte';
  import CaptionTab from './tabs/CaptionTab.svelte';
  import StyleTab from './tabs/StyleTab.svelte';
  import AITab from './tabs/AITab.svelte';
</script>

<aside class="order-2 lg:order-1 w-full lg:w-[420px] xl:w-[450px] bg-slate-900 lg:border-r border-slate-800 lg:h-[calc(100vh-61px)] lg:overflow-y-auto flex flex-col">
  <!-- Navigation Tabs -->
  <div class="grid grid-cols-4 gap-1 p-2 bg-slate-950/60 border-b border-slate-800 sticky top-0 z-20 backdrop-blur-md">
    <button
      class="tab-btn"
      class:active={uiStore.activeTab === 'video'}
      onclick={() => uiStore.setActiveTab('video')}
    >
      <i class="ph-bold ph-video-camera text-sm"></i>
      <span>1. Video &amp; Crop</span>
    </button>
    <button
      class="tab-btn"
      class:active={uiStore.activeTab === 'caption'}
      onclick={() => uiStore.setActiveTab('caption')}
    >
      <i class="ph-bold ph-text-t text-sm"></i>
      <span>2. Caption</span>
    </button>
    <button
      class="tab-btn"
      class:active={uiStore.activeTab === 'style'}
      onclick={() => uiStore.setActiveTab('style')}
    >
      <i class="ph-bold ph-paint-brush text-sm"></i>
      <span>3. Posisi &amp; Gaya</span>
    </button>
    <button
      class="tab-btn"
      class:active={uiStore.activeTab === 'ai'}
      onclick={() => uiStore.setActiveTab('ai')}
    >
      <i class="ph-bold ph-robot text-sm"></i>
      <span>4. AI Clipper</span>
    </button>
  </div>

  <!-- Controls Container -->
  <div class="p-4 sm:p-5 space-y-6 flex-1">
    {#if uiStore.activeTab === 'video'}
      <VideoTab />
    {:else if uiStore.activeTab === 'caption'}
      <CaptionTab />
    {:else if uiStore.activeTab === 'style'}
      <StyleTab />
    {:else if uiStore.activeTab === 'ai'}
      <AITab />
    {/if}
  </div>

  <!-- Sticky Bottom Export Action Area -->
  <div class="p-4 bg-slate-900 border-t border-slate-800 sticky bottom-0 z-20">
    <button
      onclick={() => uiStore.openExportModal()}
      disabled={!videoStore.videoLoaded}
      class="btn-export"
    >
      <i class="ph-bold ph-lightning text-lg"></i>
      <span>⚡ Pangkas &amp; Unduh (9:16)</span>
    </button>
    <p class="text-[11px] text-center text-slate-400 mt-2">
      Output: 1080×1920 &bull; WebM &bull; Audio Asli Sinkron
    </p>
  </div>
</aside>