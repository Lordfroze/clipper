<!-- NotificationToast.svelte - Toast Notifications -->
<script lang="ts">
  import { uiStore } from '../stores';

  function getIconClass(type: string): string {
    switch (type) {
      case 'success': return 'ph-check-circle';
      case 'error': return 'ph-warning-circle';
      default: return 'ph-info';
    }
  }

  function getIconColorClass(type: string): string {
    switch (type) {
      case 'success': return 'text-emerald-500';
      case 'error': return 'text-red-500';
      default: return 'text-brand';
    }
  }
</script>

{#each uiStore.notifications as notification (notification.id)}
  <div class="notification-banner" role="alert" aria-live="polite">
    <i class="notification-icon" class={getIconColorClass(notification.type)}></i>
    <div class="flex-1 text-sm">
      <p class="font-semibold text-white">{notification.title}</p>
      <p class="text-slate-300 text-xs mt-0.5 leading-relaxed">{notification.message}</p>
    </div>
    <button
      onclick={() => uiStore.hideNotification(notification.id)}
      class="text-slate-400 hover:text-white p-1"
      aria-label="Tutup notifikasi"
    >
      <i class="ph-bold ph-x"></i>
    </button>
  </div>
{/each}