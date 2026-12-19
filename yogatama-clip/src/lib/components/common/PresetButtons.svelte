<!-- PresetButtons.svelte - Reusable preset button group -->
<script lang="ts">
  interface PresetOption {
    value: string | number;
    label: string;
    icon?: string;
  }

  interface Props {
    options: PresetOption[];
    selectedValue: string | number;
    onSelect: (value: string | number) => void;
    class?: string;
    variant?: 'crop' | 'align' | 'bgmode' | 'vpos' | 'default';
    disabled?: boolean;
  }

  let { options, selectedValue, onSelect, class: className = '', variant = 'default', disabled = false }: Props = $props();

  function getButtonClass(optionValue: string | number) {
    const isActive = optionValue === selectedValue;

    const baseClasses = 'transition-all font-medium';
    const variantClasses: Record<string, { active: string; inactive: string }> = {
      crop: {
        active: 'bg-brand/20 border border-brand text-brand',
        inactive: 'bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200',
      },
      align: {
        active: 'bg-brand/20 border border-brand text-brand font-semibold',
        inactive: 'bg-slate-950 border border-slate-800 text-slate-400 hover:text-white',
      },
      bgmode: {
        active: 'bg-brand/20 border border-brand text-brand font-semibold',
        inactive: 'bg-slate-950 border border-slate-800 text-slate-400 hover:text-white',
      },
      vpos: {
        active: 'bg-brand/20 border border-brand text-brand font-semibold',
        inactive: 'bg-slate-950 border border-slate-800 text-slate-300 hover:border-brand',
      },
      default: {
        active: 'bg-brand/20 border border-brand text-brand',
        inactive: 'bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200',
      },
    };

    const { active, inactive } = variantClasses[variant] || variantClasses.default;
    return `${baseClasses} ${isActive ? active : inactive} rounded-lg px-2 py-2 text-xs`;
  }
</script>

<div class="grid grid-cols-3 gap-2 {className}" role="group" aria-label="Preset options">
  {#each options as option}
    <button
      type="button"
      class={getButtonClass(option.value)}
      onclick={() => !disabled && onSelect(option.value)}
      {disabled}
      aria-pressed={option.value === selectedValue}
    >
      {option.label}
    </button>
  {/each}
</div>