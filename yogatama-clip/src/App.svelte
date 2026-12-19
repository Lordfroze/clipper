<!-- App.svelte - Main Application Component -->
<script lang="ts">
  import { onMount } from 'svelte';
  import {
    Header,
    PreviewArea,
    Sidebar,
    ExportModal,
    NotificationToast,
  } from './lib/components';

  // Initialize app
  onMount(() => {
    // Set dark mode
    document.documentElement.classList.add('dark');

    // Handle keyboard shortcuts
    function handleKeyDown(e: KeyboardEvent) {
      // Space = Play/Pause (when not in input)
      if (e.code === 'Space' && !(e.target as HTMLElement).closest('input, textarea, select')) {
        e.preventDefault();
        window.dispatchEvent(new CustomEvent('app:toggle-play'));
      }
      // Arrow keys for seeking
      if (e.code === 'ArrowLeft' && !(e.target as HTMLElement).closest('input')) {
        e.preventDefault();
        window.dispatchEvent(new CustomEvent('app:seek', { detail: { delta: -1 } }));
      }
      if (e.code === 'ArrowRight' && !(e.target as HTMLElement).closest('input')) {
        e.preventDefault();
        window.dispatchEvent(new CustomEvent('app:seek', { detail: { delta: 1 } }));
      }
    }

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  });
</script>

<!-- Hidden Source Video Element (referenced by PreviewArea) -->
<video id="sourceVideo" class="hidden" playsinline crossorigin="anonymous"></video>

<Header />

<NotificationToast />

<!-- Main Workspace Layout: Desktop (Sidebar Left + Preview Center) / Mobile (Preview Top + Controls Bottom) -->
<main class="flex-1 flex flex-col lg:flex-row overflow-hidden">
  <PreviewArea />
  <Sidebar />
</main>

<ExportModal />