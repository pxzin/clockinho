<script lang="ts">
  import { Card } from './primitives';
  import { formatDuration } from '$lib/services/timeCalculations';

  interface Props {
    year: number;
    month: number; // 0-indexed
    daysWithData: Set<number>;
    totalMinutes: number;
    onDayClick: (date: string) => void;
  }

  let { year, month, daysWithData, totalMinutes, onDayClick }: Props = $props();

  const weekdays = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

  const calendarDays = $derived(() => {
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startDayOfWeek = firstDay.getDay();

    const days: (number | null)[] = [];

    // Add empty slots for days before the 1st
    for (let i = 0; i < startDayOfWeek; i++) {
      days.push(null);
    }

    // Add days of the month
    for (let d = 1; d <= daysInMonth; d++) {
      days.push(d);
    }

    return days;
  });

  function handleDayClick(day: number) {
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    onDayClick(dateStr);
  }

  function isToday(day: number): boolean {
    const today = new Date();
    return today.getFullYear() === year && today.getMonth() === month && today.getDate() === day;
  }
</script>

<Card class="p-3">
  <div class="grid grid-cols-7 gap-1 text-center">
    {#each weekdays as day}
      <div class="text-xs text-gray11 font-medium py-1">{day}</div>
    {/each}

    {#each calendarDays() as day}
      {#if day === null}
        <div></div>
      {:else}
        <button
          type="button"
          class="w-8 h-8 rounded-full text-sm transition-colors
            {daysWithData.has(day) ? 'bg-blue9 text-white hover:bg-blue10' : 'text-gray11 hover:bg-gray3'}
            {isToday(day) ? 'ring-2 ring-blue7' : ''}"
          onclick={() => handleDayClick(day)}
        >
          {day}
        </button>
      {/if}
    {/each}
  </div>

  <div class="mt-3 pt-3 border-t border-gray6 flex justify-between items-center">
    <span class="text-sm text-gray11">Total</span>
    <span class="text-lg font-semibold text-gray12">{formatDuration(totalMinutes)}</span>
  </div>
</Card>
