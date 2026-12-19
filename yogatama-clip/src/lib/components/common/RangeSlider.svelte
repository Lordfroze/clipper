<!-- RangeSlider.svelte - Reusable range input -->
<script lang="ts">
  import type { Snippet } from 'svelte';

  interface Props {
    value: number;
    min: number;
    max: number;
    step?: number;
    disabled?: boolean;
    class?: string;
    onChange: (value: number) => void;
    children?: Snippet<[number]>;
  }

  let { value, min, max, step = 1, disabled = false, class: className = '', onChange, children }: Props = $props();

  function handleInput(event: Event) {
    const target = event.target as HTMLInputElement;
    onChange(parseFloat(target.value));
  }
</script>

<div class="relative {className}">
  <input
    type="range"
    bind:value
    {min}
    {max}
    {step}
    {disabled}
    oninput={handleInput}
    class="w-full"
    aria-label="Range slider"
  />

  {#if children}
    <div class="absolute bottom-full left-1/2 -translate-x-1/2 mb-1 text-xs font-mono font-bold text-brand">
      {@render children(value)}
    </div>
  {/if}
</div>