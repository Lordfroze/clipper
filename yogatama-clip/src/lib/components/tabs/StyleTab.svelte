<!-- StyleTab.svelte - Outline, Background, Position & Width -->
<script lang="ts">
  import { captionStore } from '../../stores';
  import ColorPicker from '../common/ColorPicker.svelte';
  import RangeSlider from '../common/RangeSlider.svelte';
  import PresetButtons from '../common/PresetButtons.svelte';
</script>

<div class="space-y-6">
  <!-- 6. TEXT OUTLINE / STROKE -->
  <div class="space-y-3">
    <h2 class="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
      <i class="ph-fill ph-text-outdent text-brand"></i> Outline / Stroke Teks
    </h2>

    <div class="card">
      <div class="flex justify-between text-xs mb-2">
        <span class="text-slate-400">Ketebalan Outline</span>
        <span class="font-mono font-bold text-brand">{captionStore.outline.size}px</span>
      </div>
      <RangeSlider
        value={captionStore.outline.size}
        min={0}
        max={15}
        step={1}
        onChange={captionStore.setOutlineSize}
      />

      <div class="flex items-center justify-between pt-2 border-t border-slate-800/80 mt-3">
        <ColorPicker
          value={captionStore.outline.color}
          label="Warna Outline"
          onChange={captionStore.setOutlineColor}
        />
      </div>
    </div>
  </div>

  <!-- 7. CAPTION BACKGROUND -->
  <div class="space-y-3 pt-4 border-t border-slate-800">
    <h2 class="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
      <i class="ph-fill ph-rectangle text-brand"></i> Background Caption
    </h2>

    <PresetButtons
      options={[
        { value: 'none', label: 'None' },
        { value: 'solid', label: 'Solid' },
        { value: 'semi', label: 'Semi Transp.' },
      ]}
      selectedValue={captionStore.background.mode}
      onSelect={captionStore.setBackgroundMode}
      variant="bgmode"
    />

    <div class="card">
      <div class="flex items-center justify-between mb-3">
        <ColorPicker
          value={captionStore.background.color}
          label="Warna Background"
          onChange={captionStore.setBackgroundColor}
        />
      </div>

      {#if captionStore.background.mode !== 'none' && captionStore.background.mode !== 'solid'}
        <div class="space-y-1.5 pt-2 border-t border-slate-800/80">
          <div class="flex justify-between text-xs">
            <span class="text-slate-400">Opasitas Background</span>
            <span class="font-mono font-bold text-brand">{Math.round(captionStore.background.opacity * 100)}%</span>
          </div>
          <RangeSlider
            value={captionStore.background.opacity * 100}
            min={10}
            max={95}
            step={5}
            onChange={captionStore.setBackgroundOpacity}
          />
        </div>
      {/if}
    </div>
  </div>

  <!-- 8. CAPTION POSITION & WIDTH -->
  <div class="space-y-3 pt-4 border-t border-slate-800">
    <h2 class="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
      <i class="ph-fill ph-arrows-out-cardinal text-brand"></i> Posisi & Lebar Caption
    </h2>

    <!-- Vertical Presets -->
    <PresetButtons
      options={[
        { value: 22, label: 'Atas' },
        { value: 50, label: 'Tengah' },
        { value: 74, label: 'Bawah' },
      ]}
      selectedValue={captionStore.position.yPercent}
      onSelect={captionStore.applyVerticalPreset}
      variant="vpos"
    />

    <div class="card space-y-3.5">
      <!-- Horizontal Position -->
      <div class="space-y-1.5">
        <div class="flex justify-between text-xs">
          <span class="text-slate-400">Posisi Horizontal (X)</span>
          <span class="font-mono font-bold text-brand">{captionStore.position.xPercent}%</span>
        </div>
        <RangeSlider
          value={captionStore.position.xPercent}
          min={10}
          max={90}
          step={1}
          onChange={captionStore.setPositionX}
        />
      </div>

      <!-- Vertical Position -->
      <div class="space-y-1.5">
        <div class="flex justify-between text-xs">
          <span class="text-slate-400">Posisi Vertikal (Y)</span>
          <span class="font-mono font-bold text-brand">{captionStore.position.yPercent}%</span>
        </div>
        <RangeSlider
          value={captionStore.position.yPercent}
          min={12}
          max={88}
          step={1}
          onChange={captionStore.setPositionY}
        />
      </div>

      <!-- Caption Max Width -->
      <div class="space-y-1.5 pt-2 border-t border-slate-800/80">
        <div class="flex justify-between text-xs">
          <span class="text-slate-400">Lebar Area Teks (Wrapping)</span>
          <span class="font-mono font-bold text-brand">{captionStore.position.widthPercent}%</span>
        </div>
        <RangeSlider
          value={captionStore.position.widthPercent}
          min={40}
          max={92}
          step={2}
          onChange={captionStore.setWidthPercent}
        />
      </div>
    </div>
  </div>
</div>