<script lang="ts">
  import { onMount } from 'svelte';
  import type { TimeEntry } from '$lib/types';
  import { Button, Icon } from './primitives';
  import { formatElapsed, calculateElapsed } from '$lib/services/timeCalculations';

  interface Props {
    activeEntry: TimeEntry | null;
    onClockIn: () => void;
    onClockOut: () => void;
  }

  let { activeEntry, onClockIn, onClockOut }: Props = $props();

  let elapsed = $state('00:00:00');

  // Update elapsed time every second when clocked in
  onMount(() => {
    const interval = setInterval(() => {
      if (activeEntry) {
        elapsed = formatElapsed(calculateElapsed(activeEntry));
      }
    }, 1000);

    return () => clearInterval(interval);
  });

  // Update elapsed immediately when activeEntry changes
  $effect(() => {
    if (activeEntry) {
      elapsed = formatElapsed(calculateElapsed(activeEntry));
    } else {
      elapsed = '00:00:00';
    }
  });
</script>

{#if activeEntry}
  <div class="flex flex-col gap-2">
    <div class="text-center">
      <p class="text-sm text-gray11">Working since</p>
      <p class="text-lg font-medium text-success11 tabular-nums">{elapsed}</p>
    </div>
    <Button color="danger" size="full" onclick={onClockOut}>
      <Icon name="i-mdi-stop-circle" class="mr-2" />
      Clock Out
    </Button>
  </div>
{:else}
  <Button color="primary" size="full" onclick={onClockIn}>
    <Icon name="i-mdi-play-circle" class="mr-2" />
    Clock In
  </Button>
{/if}
