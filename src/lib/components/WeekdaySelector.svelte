<script lang="ts">
  interface Props {
    value: number[];
    onChange: (weekdays: number[]) => void;
  }

  let { value, onChange }: Props = $props();

  const days = [
    { value: 0, label: 'S' },
    { value: 1, label: 'M' },
    { value: 2, label: 'T' },
    { value: 3, label: 'W' },
    { value: 4, label: 'T' },
    { value: 5, label: 'F' },
    { value: 6, label: 'S' }
  ];

  function toggle(day: number) {
    if (value.includes(day)) {
      onChange(value.filter(d => d !== day));
    } else {
      onChange([...value, day].sort());
    }
  }
</script>

<div class="flex gap-1">
  {#each days as day}
    <button
      type="button"
      class="w-8 h-8 rounded-full text-sm font-medium transition-colors {value.includes(day.value)
        ? 'bg-blue9 text-white'
        : 'bg-gray3 text-gray11 hover:bg-gray4'}"
      onclick={() => toggle(day.value)}
    >
      {day.label}
    </button>
  {/each}
</div>
