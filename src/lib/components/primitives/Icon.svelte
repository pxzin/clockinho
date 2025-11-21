<script lang="ts">
  interface Props {
    name: string;
    size?: number;
    class?: string;
  }

  let { name, size = 16, class: className = '' }: Props = $props();

  // If name already has a prefix (i-mdi-, i-carbon-, etc), use it directly
  // Otherwise, default to carbon icons
  const iconClass = $derived(name.startsWith('i-') ? name : `i-carbon-${name}`);
</script>

<span
  class="{iconClass} {className}"
  style="width: {size}px; height: {size}px;"
  aria-hidden="true"
></span>
