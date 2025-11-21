<script lang="ts">
  import type { Snippet } from 'svelte';
  import { Button } from './primitives';

  interface Props {
    subtitle?: string;
    actions?: Snippet;
    onSettingsClick?: () => void;
    storageWarning?: boolean;
  }

  let { subtitle, actions, onSettingsClick, storageWarning }: Props = $props();
</script>

<header class="flex items-center justify-between py-2">
  <div>
    <h1 class="text-xl font-bold text-gray12">Clockinho</h1>
    {#if subtitle}
      <p class="text-sm text-gray11">{subtitle}</p>
    {/if}
    {#if storageWarning}
      <p class="text-xs text-amber9">⚠ Storage approaching limit</p>
    {/if}
  </div>
  <div class="flex gap-2">
    {#if actions}
      {@render actions()}
    {/if}
    {#if onSettingsClick}
      <Button variant="ghost" onclick={onSettingsClick}>
        ⚙
      </Button>
    {/if}
  </div>
</header>
