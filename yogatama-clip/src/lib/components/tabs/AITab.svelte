<!-- AITab.svelte - AI Pipeline: Transcribe → Analyze → Auto-Export -->
<script lang="ts">
  import { onMount } from 'svelte';
  import { aiPipelineStore } from '../../stores';
  import { exportQueueStore } from '../../stores';
  import { videoStore } from '../../stores';
  import { uiStore } from '../../stores';
  import { formatTime } from '../../utils';
  import RangeSlider from '../common/RangeSlider.svelte';
  import Select from '../common/Select.svelte';
  import ColorPicker from '../common/ColorPicker.svelte';
  import PresetButtons from '../common/PresetButtons.svelte';

  // Stepper state
  let currentStep = $state(1); // 1: audio, 2: transcribe, 3: analyze

  // Provider options
  const providerOptions = [
    { value: 'groq', label: 'Groq (Gratis, Cepat)' },
    { value: 'openrouter', label: 'OpenRouter (Banyak Model)' },
    { value: 'openai', label: 'OpenAI (gpt-4o-mini)' },
    { value: 'ollama', label: 'Ollama (Local VPS)' },
    { value: 'local', label: 'Local (Browser, Lambat)' },
  ];

  const whisperModelOptions = [
    { value: 'tiny', label: 'Tiny (39MB, Cepat)' },
    { value: 'base', label: 'Base (148MB, Lebih Akurat)' },
  ];

  // Workers
  let audioWorker: Worker | null = null;
  let transcribeWorker: Worker | null = null;
  let analyzeWorker: Worker | null = null;

  onMount(() => {
    initWorkers();
    loadSettings();
  });

  function initWorkers() {
    // Audio Extract Worker
    audioWorker = new Worker(new URL('../../workers/audioExtract.worker.ts', import.meta.url), { type: 'module' });
    audioWorker.onmessage = handleAudioWorkerMessage;

    // Transcribe Worker
    transcribeWorker = new Worker(new URL('../../workers/transcribe.worker.ts', import.meta.url), { type: 'module' });
    transcribeWorker.onmessage = handleTranscribeWorkerMessage;

    // Analyze Worker (local fallback)
    analyzeWorker = new Worker(new URL('../../workers/analyze.worker.ts', import.meta.url), { type: 'module' });
    analyzeWorker.onmessage = handleAnalyzeWorkerMessage;
  }

  function loadSettings() {
    // Load from localStorage
    const saved = localStorage.getItem('yg_ai_settings');
    if (saved) {
      try {
        const settings = JSON.parse(saved);
        aiPipelineStore.llmProvider = settings.llmProvider || 'groq';
        aiPipelineStore.apiKey = settings.apiKey || '';
        aiPipelineStore.ollamaUrl = settings.ollamaUrl || 'http://localhost:11434';
        aiPipelineStore.ollamaModel = settings.ollamaModel || 'qwen2.5:0.5b';
        aiPipelineStore.whisperModel = settings.whisperModel || 'tiny';
      } catch (e) {
        console.warn('Failed to load AI settings:', e);
      }
    }
  }

  function saveSettings() {
    const settings = {
      llmProvider: aiPipelineStore.llmProvider,
      apiKey: aiPipelineStore.apiKey,
      ollamaUrl: aiPipelineStore.ollamaUrl,
      ollamaModel: aiPipelineStore.ollamaModel,
      whisperModel: aiPipelineStore.whisperModel,
    };
    localStorage.setItem('yg_ai_settings', JSON.stringify(settings));
  }

  // ========== STEP 1: AUDIO EXTRACTION ==========
  async function startAudioExtraction() {
    if (!videoStore.videoLoaded) {
      uiStore.showNotification('Video Belum Dimuat', 'Silakan upload video terlebih dahulu.', 'error');
      return;
    }

    if (!videoStore.validateTrim()) {
      uiStore.showNotification('Trim Tidak Valid', 'Periksa waktu mulai dan selesai.', 'error');
      return;
    }

    aiPipelineStore.setAudioExtracting(true);
    aiPipelineStore.setAudioExtractError(null);
    currentStep = 1;

    try {
      // Get video blob from object URL
      const response = await fetch(videoStore.objectUrl!);
      const videoBlob = await response.blob();

      // Send to worker
      audioWorker?.postMessage({
        type: 'EXTRACT_AUDIO',
        payload: {
          videoBlob,
          startTime: videoStore.trim.start,
          endTime: videoStore.trim.end,
        },
      });
    } catch (err) {
      aiPipelineStore.setAudioExtractError(err instanceof Error ? err.message : 'Gagal memulai ekstraksi audio');
    }
  }

  function handleAudioWorkerMessage(event: MessageEvent) {
    const { type, payload } = event.data;

    switch (type) {
      case 'AUDIO_EXTRACTED':
        aiPipelineStore.setAudioBlob(payload.audioBlob);
        aiPipelineStore.setAudioExtracting(false);
        currentStep = 2;
        // Auto-start transcription
        startTranscription();
        break;
      case 'AUDIO_EXTRACT_ERROR':
        aiPipelineStore.setAudioExtractError(payload.error);
        break;
    }
  }

  // ========== STEP 2: TRANSCRIPTION ==========
  function startTranscription() {
    const audioBlob = aiPipelineStore.audioBlob;
    if (!audioBlob) {
      aiPipelineStore.setTranscriptError('Audio blob tidak tersedia');
      return;
    }

    aiPipelineStore.setTranscribing(true);
    aiPipelineStore.setTranscriptError(null);
    currentStep = 2;

    transcribeWorker?.postMessage({
      type: 'TRANSCRIBE',
      payload: {
        audio: audioBlob,
        language: 'indonesian',
        model: aiPipelineStore.whisperModel,
      },
    });
  }

  function handleTranscribeWorkerMessage(event: MessageEvent) {
    const { type, payload } = event.data;

    switch (type) {
      case 'MODEL_LOADING':
      case 'MODEL_LOAD_PROGRESS':
      case 'MODEL_LOADED':
        // Model loading progress - could show in UI
        break;
      case 'TRANSCRIBE_START':
        break;
      case 'TRANSCRIBE_PROGRESS':
        aiPipelineStore.setTranscriptProgress(payload.progress);
        break;
      case 'TRANSCRIBE_COMPLETE':
        aiPipelineStore.setTranscript(payload.segments);
        currentStep = 3;
        // Auto-start analysis
        startAnalysis();
        break;
      case 'TRANSCRIBE_ERROR':
        aiPipelineStore.setTranscriptError(payload.error);
        break;
    }
  }

  // ========== STEP 3: ANALYSIS ==========
  async function startAnalysis() {
    const segments = aiPipelineStore.transcript;
    if (!segments.length) {
      aiPipelineStore.setAnalysisError('Tidak ada transkrip untuk dianalisis');
      return;
    }

    aiPipelineStore.setAnalyzing(true);
    aiPipelineStore.setAnalysisError(null);
    currentStep = 3;
    saveSettings();

    try {
      const provider = aiPipelineStore.llmProvider;

      if (provider === 'local') {
        // Use local worker
        analyzeWorker?.postMessage({
          type: 'ANALYZE',
          payload: { segments, model: 'qwen2.5-0.5b-instruct' },
        });
      } else {
        // Use API
        const clips = await analyzeWithAPI(segments, provider);
        aiPipelineStore.setInterestingClips(clips);
      }
    } catch (err) {
      aiPipelineStore.setAnalysisError(err instanceof Error ? err.message : 'Analisis gagal');
    }
  }

  async function analyzeWithAPI(segments: any[], provider: string) {
    const { analyzeTranscript } = await import('../../utils/analyze');

    const config = {
      provider: provider as any,
      apiKey: aiPipelineStore.apiKey,
      ollamaUrl: aiPipelineStore.ollamaUrl,
      ollamaModel: aiPipelineStore.ollamaModel,
    };

    return analyzeTranscript(segments, config);
  }

  function handleAnalyzeWorkerMessage(event: MessageEvent) {
    const { type, payload } = event.data;

    switch (type) {
      case 'ANALYZE_START':
        break;
      case 'ANALYZE_COMPLETE':
        aiPipelineStore.setInterestingClips(payload.clips);
        break;
      case 'ANALYZE_ERROR':
        aiPipelineStore.setAnalysisError(payload.error);
        break;
    }
  }

  // ========== EXPORT QUEUE ==========
  function addClipToQueue(clip: any) {
    exportQueueStore.addClip(clip);
  }

  function addAllClipsToQueue() {
    exportQueueStore.addMultipleClips(aiPipelineStore.interestingClips);
  }

  function startQueueProcessing() {
    // This will be implemented in export queue component
    uiStore.showNotification('Export Queue', 'Fitur antrian export akan segera hadir.', 'info');
  }

  // ========== HELPERS ==========
  function formatClipTime(start: number, end: number) {
    return `${formatTime(start)} - ${formatTime(end)} (${(end - start).toFixed(1)}s)`;
  }

  function getScoreColor(score: number) {
    if (score >= 0.8) return 'text-emerald-400';
    if (score >= 0.6) return 'text-yellow-400';
    return 'text-slate-400';
  }
</script>

<div class="space-y-6">
  <!-- STEPPER HEADER -->
  <div class="flex items-center justify-between mb-6">
    <h2 class="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
      <i class="ph-fill ph-robot text-brand"></i> AI Auto-Clipping Pipeline
    </h2>
    <div class="flex items-center gap-1 text-xs text-slate-500">
      <span class="px-2 py-0.5 rounded {currentStep >= 1 ? 'bg-brand/20 text-brand' : 'bg-slate-800 text-slate-400'}">1</span>
      <i class="ph-bold ph-caret-right text-[10px]"></i>
      <span class="px-2 py-0.5 rounded {currentStep >= 2 ? 'bg-brand/20 text-brand' : 'bg-slate-800 text-slate-400'}">2</span>
      <i class="ph-bold ph-caret-right text-[10px]"></i>
      <span class="px-2 py-0.5 rounded {currentStep >= 3 ? 'bg-brand/20 text-brand' : 'bg-slate-800 text-slate-400'}">3</span>
    </div>
  </div>

  <!-- SETTINGS PANEL -->
  <div class="card space-y-4">
    <h3 class="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
      <i class="ph-fill ph-gear text-brand"></i> Pengaturan AI
    </h3>

    <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
      <Select
        options={providerOptions}
        value={aiPipelineStore.llmProvider}
        onChange={(v) => { aiPipelineStore.llmProvider = v; saveSettings(); }}
        label="LLM Provider"
      />

      <Select
        options={whisperModelOptions}
        value={aiPipelineStore.whisperModel}
        onChange={(v) => { aiPipelineStore.whisperModel = v; saveSettings(); }}
        label="Whisper Model"
      />
    </div>

    {#if aiPipelineStore.llmProvider === 'groq' || aiPipelineStore.llmProvider === 'openrouter' || aiPipelineStore.llmProvider === 'openai'}
      <div class="space-y-2 pt-2 border-t border-slate-800/50">
        <label for="ai-api-key" class="block text-xs text-slate-400 mb-1.5">API Key</label>
        <input
          id="ai-api-key"
          type="password"
          bind:value={aiPipelineStore.apiKey}
          onblur={saveSettings}
          placeholder="Masukkan API key..."
          class="input-field"
          aria-describedby="api-key-hint"
        />
        <p id="api-key-hint" class="text-[10px] text-slate-500">Disimpan lokal di browser (localStorage)</p>
      </div>
    {/if}

    {#if aiPipelineStore.llmProvider === 'ollama'}
      <div class="space-y-2 pt-2 border-t border-slate-800/50">
        <div class="grid grid-cols-2 gap-2">
          <input
            type="text"
            bind:value={aiPipelineStore.ollamaUrl}
            onblur={saveSettings}
            placeholder="http://localhost:11434"
            class="input-field"
          />
          <input
            type="text"
            bind:value={aiPipelineStore.ollamaModel}
            onblur={saveSettings}
            placeholder="qwen2.5:0.5b"
            class="input-field"
          />
        </div>
        <p class="text-[10px] text-slate-500">Pastikan Ollama berjalan di VPS dan accessible</p>
      </div>
    {/if}
  </div>

  <!-- START BUTTON -->
  {#if !aiPipelineStore.isProcessing && !aiPipelineStore.hasTranscript && !aiPipelineStore.hasClips}
    <button
      onclick={startAudioExtraction}
      disabled={!videoStore.videoLoaded}
      class="btn-primary w-full py-3 text-sm"
    >
      <i class="ph-bold ph-play-circle"></i>
      <span>Mulai Pipeline AI (Ekstrak Audio → Transkrip → Analisis)</span>
    </button>
  {/if}

  <!-- PROGRESS SECTIONS -->
  {#if aiPipelineStore.audioExtracting}
    <div class="card space-y-3 border-brand/30">
      <div class="flex items-center gap-2 text-sm">
        <i class="ph-bold ph-spinner-gap text-brand animate-spin"></i>
        <span class="font-medium">Mengekstrak Audio...</span>
        <span class="ml-auto font-mono text-brand">{aiPipelineStore.audioExtractProgress.toFixed(0)}%</span>
      </div>
      <div class="bg-slate-800 rounded-full h-2 overflow-hidden">
        <div class="bg-brand h-full rounded-full transition-all" style="width: {aiPipelineStore.audioExtractProgress}%"></div>
      </div>
      {#if aiPipelineStore.audioExtractError}
        <p class="text-xs text-red-400">{aiPipelineStore.audioExtractError}</p>
      {/if}
    </div>
  {/if}

  {#if aiPipelineStore.transcribing}
    <div class="card space-y-3 border-brand/30">
      <div class="flex items-center gap-2 text-sm">
        <i class="ph-bold ph-spinner-gap text-brand animate-spin"></i>
        <span class="font-medium">Mentranskripsi (Whisper {aiPipelineStore.whisperModel})...</span>
        <span class="ml-auto font-mono text-brand">{aiPipelineStore.transcriptProgress.toFixed(0)}%</span>
      </div>
      <div class="bg-slate-800 rounded-full h-2 overflow-hidden">
        <div class="bg-brand h-full rounded-full transition-all" style="width: {aiPipelineStore.transcriptProgress}%"></div>
      </div>
      {#if aiPipelineStore.transcriptError}
        <p class="text-xs text-red-400">{aiPipelineStore.transcriptError}</p>
      {/if}
    </div>
  {/if}

  {#if aiPipelineStore.analyzing}
    <div class="card space-y-3 border-brand/30">
      <div class="flex items-center gap-2 text-sm">
        <i class="ph-bold ph-spinner-gap text-brand animate-spin"></i>
        <span class="font-medium">Menganalisis dengan {aiPipelineStore.llmProvider.toUpperCase()}...</span>
      </div>
      <div class="bg-slate-800 rounded-full h-2 overflow-hidden">
        <div class="bg-brand h-full rounded-full animate-pulse" style="width: 100%"></div>
      </div>
      {#if aiPipelineStore.analysisError}
        <p class="text-xs text-red-400">{aiPipelineStore.analysisError}</p>
      {/if}
    </div>
  {/if}

  <!-- TRANSCRIPT VIEWER -->
  {#if aiPipelineStore.hasTranscript}
    <div class="card space-y-3">
      <div class="flex items-center justify-between">
        <h3 class="text-xs font-bold uppercase tracking-wider text-slate-400">Transkrip ({aiPipelineStore.transcript.length} segmen)</h3>
        <button
          onclick={() => startAnalysis()}
          disabled={aiPipelineStore.analyzing}
          class="text-xs text-brand hover:underline"
        >
          {aiPipelineStore.analyzing ? 'Menganalisis...' : 'Analisis Ulang'}
        </button>
      </div>

      <div class="max-h-64 overflow-y-auto space-y-1.5">
        {#each aiPipelineStore.transcript as segment}
          <button
            type="button"
            class="text-xs p-2 bg-slate-900 rounded-lg border border-slate-800 hover:border-brand/30 transition-colors cursor-pointer w-full text-left"
            onclick={() => { /* seek video */ }}
          >
            <div class="flex items-center gap-2 mb-0.5">
              <span class="font-mono text-brand text-[10px]">{formatTime(segment.start)} - {formatTime(segment.end)}</span>
              <span class="text-slate-500 text-[10px]">({(segment.end - segment.start).toFixed(1)}s)</span>
            </div>
            <p class="text-slate-300 line-clamp-2">{segment.text}</p>
          </button>
        {/each}
      </div>
    </div>
  {/if}

  <!-- SUGGESTED CLIPS -->
  {#if aiPipelineStore.hasClips}
    <div class="card space-y-3">
      <h3 class="text-xs font-bold uppercase tracking-wider text-slate-400">Clip Disarankan ({aiPipelineStore.interestingClips.length})</h3>

      <div class="space-y-2">
        {#each aiPipelineStore.interestingClips as clip}
          <div class="bg-slate-900 border border-slate-800 rounded-xl p-3 hover:border-brand/30 transition-colors">
            <div class="flex items-start justify-between gap-2 mb-2">
              <div class="flex-1 min-w-0">
                <div class="flex items-center gap-2 text-xs mb-1">
                  <span class="font-mono text-brand">{formatTime(clip.start)} - {formatTime(clip.end)}</span>
                  <span class="px-1.5 py-0.5 rounded text-[10px] font-bold {getScoreColor(clip.score)} bg-slate-800">
                    {(clip.score * 100).toFixed(0)}%
                  </span>
                  <span class="text-slate-500 text-[10px]">({(clip.end - clip.start).toFixed(1)}s)</span>
                </div>
                <p class="text-slate-300 text-xs font-medium line-clamp-1">{clip.suggestedTitle}</p>
                <p class="text-slate-500 text-[10px] mt-1 line-clamp-2">{clip.reason}</p>
              </div>
              <button
                onclick={() => addClipToQueue(clip)}
                class="btn-primary px-3 py-1.5 text-xs whitespace-nowrap shrink-0"
              >
                + Antrian
              </button>
            </div>
          </div>
        {/each}
      </div>

      <div class="flex gap-2 pt-2 border-t border-slate-800/50">
        <button
          onclick={addAllClipsToQueue}
          class="btn-secondary flex-1 py-2 text-xs"
        >
          Tambah Semua ke Antrian
        </button>
        <button
          onclick={startQueueProcessing}
          class="btn-primary flex-1 py-2 text-xs"
        >
          Mulai Export Semua
        </button>
      </div>
    </div>
  {/if}

  <!-- EXPORT QUEUE PREVIEW -->
  {#if exportQueueStore.queue.length > 0}
    <div class="card space-y-3 border-emerald-500/30">
      <h3 class="text-xs font-bold uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
        <i class="ph-fill ph-list-checks"></i> Antrian Export ({exportQueueStore.queue.length})
      </h3>

      <div class="max-h-48 overflow-y-auto space-y-1.5">
        {#each exportQueueStore.queue as item}
          <div class="flex items-center gap-2 text-xs p-2 bg-slate-900 rounded-lg border border-slate-800">
            <span class="w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold
              {item.status === 'completed' ? 'bg-emerald-500/20 text-emerald-400' :
               item.status === 'processing' ? 'bg-brand/20 text-brand animate-pulse' :
               item.status === 'failed' ? 'bg-red-500/20 text-red-400' :
               'bg-slate-700 text-slate-400'}">
              {item.status === 'completed' ? '✓' : item.status === 'processing' ? '⟳' : item.status === 'failed' ? '✕' : '⏳'}
            </span>
            <div class="flex-1 min-w-0">
              <p class="text-slate-300 truncate">{item.clip.suggestedTitle}</p>
              <div class="flex items-center gap-2 text-[10px] text-slate-500">
                <span>{formatTime(item.clip.start)} - {formatTime(item.clip.end)}</span>
                <span class="font-mono">{item.progress}%</span>
              </div>
            </div>
            {#if item.status === 'failed'}
              <button onclick={() => exportQueueStore.retryClip(item.id)} class="text-xs text-red-400 hover:underline">Retry</button>
            {/if}
          </div>
        {/each}
      </div>

      <div class="bg-slate-800 rounded-full h-2 overflow-hidden">
        <div class="bg-emerald-500 h-full rounded-full transition-all" style="width: {exportQueueStore.totalProgress}%"></div>
      </div>
      <p class="text-[10px] text-slate-500 text-center">Total Progress: {exportQueueStore.totalProgress}%</p>
    </div>
  {/if}

  <!-- RESET BUTTON -->
  {#if aiPipelineStore.hasTranscript || aiPipelineStore.hasClips}
    <button
      onclick={() => { aiPipelineStore.resetPipeline(); currentStep = 1; }}
      class="btn-secondary w-full py-2 text-xs"
    >
      <i class="ph-bold ph-arrow-counter-clockwise"></i>
      Reset Pipeline
    </button>
  {/if}
</div>