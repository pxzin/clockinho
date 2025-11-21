<script lang="ts">
  import { Button, Icon } from './primitives';
  import { getRelativeDayLabel, isToday } from '$lib/utils/formatDate';

  interface Props {
    value: string;
    onchange: (date: string) => void;
  }

  let { value, onchange }: Props = $props();

  function previousDay() {
    const date = new Date(value + 'T12:00:00');
    date.setDate(date.getDate() - 1);
    onchange(date.toLocaleDateString('en-CA'));
  }

  function nextDay() {
    const date = new Date(value + 'T12:00:00');
    date.setDate(date.getDate() + 1);
    onchange(date.toLocaleDateString('en-CA'));
  }

  function goToToday() {
    onchange(new Date().toLocaleDateString('en-CA'));
  }

  const displayLabel = $derived(getRelativeDayLabel(value));
  const showTodayButton = $derived(!isToday(value));
</script>

<div class="flex items-center justify-between py-2">
  <Button variant="ghost" color="gray" size="sm" onclick={previousDay}>
    <Icon name="i-mdi-chevron-left" />
  </Button>

  <div class="flex items-center gap-2">
    <span class="font-medium text-gray12">{displayLabel}</span>
    {#if showTodayButton}
      <Button variant="ghost" color="primary" size="sm" onclick={goToToday}>
        Today
      </Button>
    {/if}
  </div>

  <Button variant="ghost" color="gray" size="sm" onclick={nextDay}>
    <Icon name="i-mdi-chevron-right" />
  </Button>
</div>
