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
        // Dispatch custom event for play/pause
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

<!DOCTYPE html>
<html lang="id" class="dark">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Yogatama Clip 9:16 - Vertical Video Clipper</title>

  <!-- Google Fonts untuk Caption & UI -->
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Anton&family=Bebas+Neue&family=Inter:wght@400;500;600;700&family=Montserrat:wght@600;700;800&family=Poppins:wght@600;700;800&family=Roboto:wght@500;700;900&display=swap" rel="stylesheet">

  <!-- Phosphor Icons -->
  <script src="https://unpkg.com/@phosphor-icons/web"></script>
</head>

<body class="bg-slate-950 text-slate-200 font-sans antialiased min-h-screen flex flex-col selection:bg-brand selection:text-white">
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
</body>
</html>