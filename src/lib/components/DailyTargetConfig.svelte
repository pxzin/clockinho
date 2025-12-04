<script lang="ts">
  interface Props {
    dailyTargetMinutes: number;
    defaultBreakMinutes: number;
    onDailyTargetChange: (minutes: number) => void;
    onBreakChange: (minutes: number) => void;
  }

  let { dailyTargetMinutes, defaultBreakMinutes, onDailyTargetChange, onBreakChange }: Props = $props();

  // Convert daily target to hours and minutes for display
  let targetHours = $derived(Math.floor(dailyTargetMinutes / 60));
  let targetMins = $derived(dailyTargetMinutes % 60);

  // Convert break to hours and minutes for display
  let breakHours = $derived(Math.floor(defaultBreakMinutes / 60));
  let breakMins = $derived(defaultBreakMinutes % 60);

  function handleTargetHoursChange(e: Event) {
    const target = e.target as HTMLInputElement;
    const newHours = parseInt(target.value) || 0;
    onDailyTargetChange(Math.max(0, Math.min(24, newHours)) * 60 + targetMins);
  }

  function handleTargetMinutesChange(e: Event) {
    const target = e.target as HTMLInputElement;
    const newMinutes = parseInt(target.value) || 0;
    onDailyTargetChange(targetHours * 60 + Math.max(0, Math.min(59, newMinutes)));
  }

  function handleBreakHoursChange(e: Event) {
    const target = e.target as HTMLInputElement;
    const newHours = parseInt(target.value) || 0;
    onBreakChange(Math.max(0, Math.min(4, newHours)) * 60 + breakMins);
  }

  function handleBreakMinutesChange(e: Event) {
    const target = e.target as HTMLInputElement;
    const newMinutes = parseInt(target.value) || 0;
    onBreakChange(breakHours * 60 + Math.max(0, Math.min(59, newMinutes)));
  }
</script>

<div class="flex flex-col gap-4">
  <fieldset class="flex flex-col gap-2">
    <legend class="text-sm font-medium text-gray12">Daily Work Target</legend>
    <div class="flex items-center gap-2">
      <div class="flex items-center gap-1">
        <label class="sr-only" for="daily-target-hours">Hours</label>
        <input
          id="daily-target-hours"
          type="number"
          min="0"
          max="24"
          value={targetHours}
          onchange={handleTargetHoursChange}
          class="w-16 px-2 py-1 text-sm bg-gray3 border border-gray6 rounded text-gray12 tabular-nums"
        />
        <span class="text-sm text-gray11">h</span>
      </div>
      <div class="flex items-center gap-1">
        <label class="sr-only" for="daily-target-minutes">Minutes</label>
        <input
          id="daily-target-minutes"
          type="number"
          min="0"
          max="59"
          value={targetMins}
          onchange={handleTargetMinutesChange}
          class="w-16 px-2 py-1 text-sm bg-gray3 border border-gray6 rounded text-gray12 tabular-nums"
        />
        <span class="text-sm text-gray11">min</span>
      </div>
    </div>
    <p class="text-xs text-gray11">Expected work hours per day</p>
  </fieldset>

  <fieldset class="flex flex-col gap-2">
    <legend class="text-sm font-medium text-gray12">Default Break</legend>
    <div class="flex items-center gap-2">
      <div class="flex items-center gap-1">
        <label class="sr-only" for="break-hours">Hours</label>
        <input
          id="break-hours"
          type="number"
          min="0"
          max="4"
          value={breakHours}
          onchange={handleBreakHoursChange}
          class="w-16 px-2 py-1 text-sm bg-gray3 border border-gray6 rounded text-gray12 tabular-nums"
        />
        <span class="text-sm text-gray11">h</span>
      </div>
      <div class="flex items-center gap-1">
        <label class="sr-only" for="break-minutes">Minutes</label>
        <input
          id="break-minutes"
          type="number"
          min="0"
          max="59"
          value={breakMins}
          onchange={handleBreakMinutesChange}
          class="w-16 px-2 py-1 text-sm bg-gray3 border border-gray6 rounded text-gray12 tabular-nums"
        />
        <span class="text-sm text-gray11">min</span>
      </div>
    </div>
    <p class="text-xs text-gray11">Assumed break time when predicting clock-out (before first break)</p>
  </fieldset>
</div>

<style>
  .sr-only {
    position: absolute;
    width: 1px;
    height: 1px;
    padding: 0;
    margin: -1px;
    overflow: hidden;
    clip: rect(0, 0, 0, 0);
    white-space: nowrap;
    border-width: 0;
  }
</style>
