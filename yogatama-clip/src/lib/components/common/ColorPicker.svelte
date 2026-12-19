<!-- ColorPicker.svelte - Color input with hex display and quick swatches -->
<script lang="ts">
  interface Props {
    value: string;
    label?: string;
    hexDisplay?: boolean;
    swatches?: string[];
    onChange: (value: string) => void;
    onSwatchClick?: (value: string) => void;
    disabled?: boolean;
  }

  let { value, label, hexDisplay = true, swatches = [], onChange, onSwatchClick, disabled = false }: Props = $props();

  function handleColorChange(event: Event) {
    const target = event.target as HTMLInputElement;
    onChange(target.value.toUpperCase());
  }

  function handleSwatchClick(color: string) {
    onChange(color.toUpperCase());
    onSwatchClick?.(color.toUpperCase());
  }
</script>

<div class="space-y-1.5">
  {#if label}
    <label for="color-picker-{label?.replace(/\s+/g, '-').toLowerCase()}" class="block text-xs text-slate-400 mb-1.5">{label}</label>
  {/if}

  <div class="flex items-center gap-2 bg-slate-950 border border-slate-800 rounded-xl px-3 py-1.5">
    <input
      id="color-picker-{label?.replace(/\s+/g, '-').toLowerCase()}"
      type="color"
      bind:value
      onchange={handleColorChange}
      {disabled}
      class="w-7 h-7 cursor-pointer"
      aria-label="Color picker"
    />

    {#if hexDisplay}
      <span class="text-xs font-mono text-slate-200 uppercase">{value.toUpperCase()}</span>
    {/if}

    {#if swatches.length > 0}
      <div class="ml-auto flex gap-1">
        {#each swatches as color}
          <button
            type="button"
            onclick={() => handleSwatchClick(color)}
            class="w-4 h-4 rounded-full border border-slate-600 hover:scale-110 transition-transform"
            style="background-color: {color}"
            aria-label={`Quick color: ${color}`}
          ></button>
        {/each}
      </div>
    {/if}
  </div>
</div>