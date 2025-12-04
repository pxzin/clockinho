<script lang="ts">
  import type { TimeEntry } from '$lib/types';
  import { Button, Icon } from './primitives';
  import { formatElapsed, calculateElapsed, calculateTotalMinutes } from '$lib/services/timeCalculations';

  interface Props {
    activeEntry: TimeEntry | null;
    completedEntriesToday?: TimeEntry[];
    dailyTargetMinutes?: number;
    defaultBreakMinutes?: number;
    onClockIn: () => void;
    onClockOut: () => void;
  }

  let { activeEntry, completedEntriesToday = [], dailyTargetMinutes = 480, defaultBreakMinutes = 60, onClockIn, onClockOut }: Props = $props();

  let elapsed = $state('00:00:00');
  let predictedClockOut = $state<string | null>(null);
  let includesBreak = $state(false);

  /**
   * Calculate predicted clock-out time based on:
   * - Completed entries today (minutes)
   * - Active entry start time
   * - Daily target (minutes)
   * - Default break time (added if no completed entries exist yet)
   */
  function calculatePredictedClockOut(
    activeEntry: TimeEntry,
    completedMinutes: number,
    targetMinutes: number,
    breakMinutes: number,
    hasCompletedEntries: boolean
  ): string | null {
    const remainingMinutes = targetMinutes - completedMinutes;
    if (remainingMinutes <= 0) {
      return null; // Already reached target
    }

    // If no completed entries yet, we need to account for the break
    // (user hasn't taken their break yet, so we add it to the prediction)
    const breakToAdd = hasCompletedEntries ? 0 : breakMinutes;

    const startTime = new Date(activeEntry.startTime);
    const predictedEnd = new Date(startTime.getTime() + (remainingMinutes + breakToAdd) * 60 * 1000);

    // Format as HH:MM
    return predictedEnd.toLocaleTimeString('pt-BR', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false
    });
  }

  // Format break time for display (e.g., "1h" or "1h 30min")
  function formatBreakTime(minutes: number): string {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    if (hours > 0 && mins > 0) {
      return `${hours}h ${mins}min`;
    } else if (hours > 0) {
      return `${hours}h`;
    }
    return `${mins}min`;
  }

  // Update elapsed time every second when clocked in
  // Includes completed entries from today + active entry elapsed
  $effect(() => {
    if (activeEntry) {
      // completedMinutes is in minutes, convert to milliseconds
      const completedMinutes = calculateTotalMinutes(completedEntriesToday);
      const completedMs = completedMinutes * 60 * 1000;
      const hasCompletedEntries = completedEntriesToday.length > 0;

      // Track if break is being included in prediction
      includesBreak = !hasCompletedEntries && defaultBreakMinutes > 0;

      // Calculate predicted clock-out time
      predictedClockOut = calculatePredictedClockOut(
        activeEntry,
        completedMinutes,
        dailyTargetMinutes,
        defaultBreakMinutes,
        hasCompletedEntries
      );

      const updateElapsed = () => {
        // calculateElapsed returns milliseconds
        const activeMs = calculateElapsed(activeEntry);
        const totalMs = completedMs + activeMs;
        elapsed = formatElapsed(totalMs);
      };
      updateElapsed();
      const interval = setInterval(updateElapsed, 1000);
      return () => clearInterval(interval);
    } else {
      elapsed = '00:00:00';
      predictedClockOut = null;
      includesBreak = false;
    }
  });
</script>

{#if activeEntry}
  <div class="flex flex-col gap-2">
    <div class="text-center">
      <p class="text-sm text-gray11">Worked today</p>
      <p class="text-lg font-medium text-success11 tabular-nums">{elapsed}</p>
      {#if predictedClockOut}
        <p class="text-sm text-gray11 mt-1">
          Clock out at <span class="font-medium text-blue11">{predictedClockOut}</span> to complete your day{#if includesBreak}
            <span class="text-gray10"> (+ {formatBreakTime(defaultBreakMinutes)} break)</span>
          {/if}
        </p>
      {:else if activeEntry}
        <p class="text-sm text-success11 mt-1">Daily target reached!</p>
      {/if}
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
