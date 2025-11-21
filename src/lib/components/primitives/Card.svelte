<script lang="ts">
  import type { Snippet } from 'svelte';

  interface Props {
    class?: string;
    children: Snippet;
  }

  let { class: className = '', children }: Props = $props();
</script>

<div class="bg-gray2 border border-gray6 rounded-lg p-4 {className}">
  {@render children()}
</div>
