<script lang="ts">
  interface Props {
    type?: 'text' | 'time' | 'date';
    value?: string;
    placeholder?: string;
    disabled?: boolean;
    required?: boolean;
    id?: string;
    oninput?: (value: string) => void;
    class?: string;
  }

  let {
    type = 'text',
    value = $bindable(''),
    placeholder = '',
    disabled = false,
    required = false,
    id,
    oninput,
    class: className = ''
  }: Props = $props();

  function handleInput(e: Event) {
    const target = e.target as HTMLInputElement;
    value = target.value;
    oninput?.(target.value);
  }
</script>

<input
  {type}
  {value}
  {placeholder}
  {disabled}
  {required}
  {id}
  oninput={handleInput}
  class="input-field w-full px-3 py-2 bg-gray1 border border-gray7 rounded-md text-gray12 placeholder-gray9 focus:outline-none focus:ring-2 focus:ring-primary7 focus:border-transparent disabled:opacity-50 disabled:cursor-not-allowed {className}"
/>

<style>
  .input-field::-webkit-calendar-picker-indicator {
    filter: invert(0.7);
    cursor: pointer;
  }

  .input-field::-webkit-calendar-picker-indicator:hover {
    filter: invert(0.9);
  }
</style>
