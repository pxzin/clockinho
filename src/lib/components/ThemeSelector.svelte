<script lang="ts">
  import type { UserPreferences } from '$lib/types';
  import { Button } from './primitives';

  interface Props {
    value: UserPreferences['theme'];
    onChange: (theme: UserPreferences['theme']) => void;
  }

  let { value, onChange }: Props = $props();

  const themes: { value: UserPreferences['theme']; label: string }[] = [
    { value: 'light', label: 'Light' },
    { value: 'dark', label: 'Dark' },
    { value: 'system', label: 'System' }
  ];
</script>

<div class="flex flex-col gap-2">
  <span class="text-sm text-gray11">Theme</span>
  <div class="flex gap-2" role="group" aria-label="Theme selection">
    {#each themes as theme}
      <Button
        variant={value === theme.value ? 'solid' : 'outline'}
        onclick={() => onChange(theme.value)}
      >
        {theme.label}
      </Button>
    {/each}
  </div>
</div>
