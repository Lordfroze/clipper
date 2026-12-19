// ==========================================
// EXPORT QUEUE STORE - Svelte 5 Runes
// ==========================================

import type {
  ExportQueueState,
  QueuedClip,
  InterestingClip,
} from '../types';

import {
  DEFAULT_EXPORT_QUEUE,
} from '../types';

function createExportQueueStore() {
  let queue = $state<QueuedClip[]>([]);
  let concurrency = $state(1);
  let isProcessing = $state(false);

  // Derived
  const pendingClips = $derived(queue.filter((c) => c.status === 'pending'));
  const processingClips = $derived(queue.filter((c) => c.status === 'processing'));
  const completedClips = $derived(queue.filter((c) => c.status === 'completed'));
  const failedClips = $derived(queue.filter((c) => c.status === 'failed'));
  const totalProgress = $derived(
    queue.length > 0
      ? Math.round(queue.reduce((sum, c) => sum + c.progress, 0) / queue.length)
      : 0
  );
  const canProcessMore = $derived(processingClips.length < concurrency && pendingClips.length > 0);

  // Actions
  const addClip = (clip: InterestingClip) => {
    const id = crypto.randomUUID();
    const queuedClip: QueuedClip = {
      id,
      clip,
      status: 'pending',
      progress: 0,
      blob: null,
      error: null,
      createdAt: Date.now(),
      startedAt: null,
      completedAt: null,
    };
    queue = [...queue, queuedClip];
    return id;
  };

  const addMultipleClips = (clips: InterestingClip[]) => {
    const newClips: QueuedClip[] = clips.map((clip) => ({
      id: crypto.randomUUID(),
      clip,
      status: 'pending' as const,
      progress: 0,
      blob: null,
      error: null,
      createdAt: Date.now(),
      startedAt: null,
      completedAt: null,
    }));
    queue = [...queue, ...newClips];
    return newClips.map((c) => c.id);
  };

  const removeClip = (id: string) => {
    queue = queue.filter((c) => c.id !== id);
  };

  const clearQueue = () => {
    queue = [];
  };

  const clearCompleted = () => {
    queue = queue.filter((c) => c.status !== 'completed');
  };

  const setClipStatus = (id: string, status: QueuedClip['status']) => {
    queue = queue.map((c) => {
      if (c.id !== id) return c;
      const updated = { ...c, status };
      if (status === 'processing') updated.startedAt = Date.now();
      if (status === 'completed' || status === 'failed') updated.completedAt = Date.now();
      return updated;
    });
  };

  const setClipProgress = (id: string, progress: number) => {
    queue = queue.map((c) =>
      c.id === id ? { ...c, progress: Math.max(0, Math.min(100, progress)) } : c
    );
  };

  const setClipBlob = (id: string, blob: Blob) => {
    queue = queue.map((c) => (c.id === id ? { ...c, blob, status: 'completed' as const, progress: 100 } : c));
  };

  const setClipError = (id: string, error: string) => {
    queue = queue.map((c) => (c.id === id ? { ...c, error, status: 'failed' as const } : c));
  };

  const retryClip = (id: string) => {
    queue = queue.map((c) =>
      c.id === id ? { ...c, status: 'pending' as const, progress: 0, error: null, startedAt: null, completedAt: null } : c
    );
  };

  const setConcurrency = (value: number) => {
    concurrency = Math.max(1, Math.min(3, Math.round(value)));
  };

  const setProcessing = (value: boolean) => {
    isProcessing = value;
  };

  const getNextPending = (): QueuedClip | null => {
    return queue.find((c) => c.status === 'pending') ?? null;
  };

  return {
    // State
    get queue() { return queue; },
    get concurrency() { return concurrency; },
    get isProcessing() { return isProcessing; },

    // Derived
    get pendingClips() { return pendingClips; },
    get processingClips() { return processingClips; },
    get completedClips() { return completedClips; },
    get failedClips() { return failedClips; },
    get totalProgress() { return totalProgress; },
    get canProcessMore() { return canProcessMore; },

    // Actions
    addClip,
    addMultipleClips,
    removeClip,
    clearQueue,
    clearCompleted,
    setClipStatus,
    setClipProgress,
    setClipBlob,
    setClipError,
    retryClip,
    setConcurrency,
    setProcessing,
    getNextPending,
  };
}

export const exportQueueStore = createExportQueueStore();