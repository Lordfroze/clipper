<!-- CaptionTab.svelte - Caption Text, Font Settings -->
<script lang="ts">
  import { captionStore } from '../../stores';
  import { FONT_FAMILIES } from '../../types';
  import Select from '../common/Select.svelte';
  import ColorPicker from '../common/ColorPicker.svelte';
  import RangeSlider from '../common/RangeSlider.svelte';
  import PresetButtons from '../common/PresetButtons.svelte';
</script>

<div class="space-y-6">
  <!-- 4. CAPTION TEXT -->
  <div class="space-y-2.5">
    <div class="flex items-center justify-between">
      <h2 id="caption-text-label" class="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
        <i class="ph-fill ph-subtitles text-brand"></i> Teks Caption
      </h2>
      <button type="button" onclick={captionStore.clearCaption} class="text-[11px] text-slate-400 hover:text-brand transition-colors">
        Hapus Teks
      </button>
    </div>
    <textarea
      id="caption-text-input"
      aria-labelledby="caption-text-label"
      bind:value={captionStore.caption.text}
      rows="3"
      placeholder="Masukkan teks caption di sini..."
      class="input-field-sm resize-none"
    ></textarea>
  </div>

  <!-- 5. FONT FAMILY & SIZE -->
  <div class="space-y-4 pt-4 border-t border-slate-800">
    <h2 class="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
      <i class="ph-fill ph-text-aa text-brand"></i> Tipografi Caption
    </h2>

    <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
      <Select
        options={FONT_FAMILIES}
        value={captionStore.caption.fontFamily}
        onChange={captionStore.setFontFamily}
        label="Font Family"
      />

      <ColorPicker
        value={captionStore.caption.fontColor}
        label="Warna Teks"
        swatches={['#FFFFFF', '#FACC15', '#FA6F05']}
        onChange={captionStore.setFontColor}
      />
    </div>

    <!-- Font Size Slider -->
    <div class="card">
      <div class="flex justify-between text-xs mb-2">
        <span class="text-slate-400">Ukuran Font</span>
        <span class="font-mono font-bold text-brand">{captionStore.caption.fontSize}px</span>
      </div>
      <RangeSlider
        value={captionStore.caption.fontSize}
        min={24}
        max={120}
        step={2}
        onChange={captionStore.setFontSize}
      />
    </div>

    <!-- Text Alignment -->
    <div>
      <label class="block text-xs text-slate-400 mb-1.5">Perataan Teks (Alignment)</label>
      <PresetButtons
        options={[
          { value: 'left', label: '<i class="ph-bold ph-text-align-left"></i> Left' },
          { value: 'center', label: '<i class="ph-bold ph-text-align-center"></i> Center' },
          { value: 'right', label: '<i class="ph-bold ph-text-align-right"></i> Right' },
        ]}
        selectedValue={captionStore.caption.textAlign}
        onSelect={captionStore.setTextAlign}
        variant="align"
      />
    </div>
  </div>
</div>