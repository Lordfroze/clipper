<!-- Select.svelte - Styled select dropdown -->
<script lang="ts">
  interface Option {
    value: string;
    label: string;
  }

  interface Props {
    options: Option[];
    value: string;
    label?: string;
    onChange: (value: string) => void;
    disabled?: boolean;
    class?: string;
  }

  let { options, value, label, onChange, disabled = false, class: className = '' }: Props = $props();

  function handleChange(event: Event) {
    const target = event.target as HTMLSelectElement;
    onChange(target.value);
  }
</script>

<div class="space-y-1.5 {className}">
  {#if label}
    <label for="select-{label?.replace(/\s+/g, '-').toLowerCase()}" class="block text-xs text-slate-400 mb-1.5">{label}</label>
  {/if}

  <select
    id="select-{label?.replace(/\s+/g, '-').toLowerCase()}"
    bind:value
    onchange={handleChange}
    {disabled}
    class="w-full bg-slate-950 border border-slate-800 focus:border-brand rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none"
  >
    {#each options as option}
      <option value={option.value}>{option.label}</option>
    {/each}
  </select>
</div>