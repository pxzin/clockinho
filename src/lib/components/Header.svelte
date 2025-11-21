<script lang="ts">
  import type { Snippet } from 'svelte';

  interface Props {
    subtitle?: string;
    actions?: Snippet;
  }

  let { subtitle, actions }: Props = $props();
</script>

<header class="flex items-center justify-between py-2">
  <div>
    <h1 class="text-xl font-bold text-gray12">Clockinho</h1>
    {#if subtitle}
      <p class="text-sm text-gray11">{subtitle}</p>
    {/if}
  </div>
  {#if actions}
    <div class="flex gap-2">
      {@render actions()}
    </div>
  {/if}
</header>
