<script lang="ts">
  interface Props {
    name: string;
    size?: number;
    class?: string;
  }

  let { name, size = 16, class: className = '' }: Props = $props();
</script>

<span
  class="i-carbon-{name} {className}"
  style="width: {size}px; height: {size}px;"
  aria-hidden="true"
></span>
