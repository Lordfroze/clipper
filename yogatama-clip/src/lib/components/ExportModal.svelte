<!-- ExportModal.svelte - Export Progress Modal -->
<script lang="ts">
  import { uiStore } from '../stores';
  import { exportQueueStore } from '../stores';
  import { formatTime } from '../utils';
</script>

{#if uiStore.exportModalOpen}
  <div class="export-modal" role="dialog" aria-modal="true" aria-labelledby="export-modal-title">
    <div class="export-modal-content">
      <button
        class="absolute top-4 right-4 text-slate-400 hover:text-white p-1"
        onclick={() => uiStore.closeExportModal()}
        aria-label="Tutup modal export"
      >
        <i class="ph-bold ph-x text-xl"></i>
      </button>
      <div class="export-modal-icon">
        <i class="ph-bold ph-spinner-gap text-3xl animate-spin"></i>
      </div>
      <h3 id="export-modal-title" class="text-lg font-bold text-white">Merender Video 9:16...</h3>
      <p class="text-xs text-slate-400 mt-1 mb-5">Harap tetap berada di halaman ini. Video dirender secara real-time untuk menjaga sinkronisasi audio.</p>

      <!-- Progress Bar -->
      <div class="export-progress-track">
        <div class="export-progress-bar" style="width: {exportQueueStore.totalProgress}%"></div>
      </div>
      <div class="flex justify-between text-xs text-slate-400 font-medium mb-6">
        <span>{exportQueueStore.processingClips.length > 0 ? `Clip ${exportQueueStore.completedClips.length + 1} dari ${exportQueueStore.queue.length}` : 'Menunggu...'}</span>
        <span class="text-emerald-500 font-bold">{exportQueueStore.totalProgress}%</span>
      </div>

      <div class="text-xs text-slate-500 mb-4">
        {#if exportQueueStore.processingClips.length > 0}
          <div class="flex justify-between">
            <span>Sedang diproses: {exportQueueStore.processingClips[0].clip.suggestedTitle}</span>
            <span>{exportQueueStore.processingClips[0].progress}%</span>
          </div>
        {:else if exportQueueStore.pendingClips.length > 0}
          Menunggu {exportQueueStore.pendingClips.length} clip...
        {:else if exportQueueStore.completedClips.length > 0}
          {exportQueueStore.completedClips.length} clip selesai
        {/if}
      </div>

      <button
        onclick={() => { uiStore.closeExportModal(); /* cancel export */ }}
        class="btn-secondary w-full py-2.5"
      >
        Batal
      </button>
    </div>
  </div>
{/if}