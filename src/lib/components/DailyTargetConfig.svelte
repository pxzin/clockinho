<script lang="ts">
  interface Props {
    dailyTargetMinutes: number;
    defaultBreakMinutes: number;
    onDailyTargetChange: (minutes: number) => void;
    onBreakChange: (minutes: number) => void;
  }

  let { dailyTargetMinutes, defaultBreakMinutes, onDailyTargetChange, onBreakChange }: Props = $props();

  // Local state for inputs to avoid conflicts during typing
  let localTargetHours = $state(Math.floor(dailyTargetMinutes / 60));
  let localTargetMins = $state(dailyTargetMinutes % 60);
  let localBreakHours = $state(Math.floor(defaultBreakMinutes / 60));
  let localBreakMins = $state(defaultBreakMinutes % 60);

  // Sync local state when props change (e.g., on initial load)
  $effect(() => {
    localTargetHours = Math.floor(dailyTargetMinutes / 60);
    localTargetMins = dailyTargetMinutes % 60;
  });

  $effect(() => {
    localBreakHours = Math.floor(defaultBreakMinutes / 60);
    localBreakMins = defaultBreakMinutes % 60;
  });

  function handleTargetHoursChange(e: Event) {
    const target = e.target as HTMLInputElement;
    const newHours = Math.max(0, Math.min(24, parseInt(target.value) || 0));
    localTargetHours = newHours;
    onDailyTargetChange(newHours * 60 + localTargetMins);
  }

  function handleTargetMinutesChange(e: Event) {
    const target = e.target as HTMLInputElement;
    const newMinutes = Math.max(0, Math.min(59, parseInt(target.value) || 0));
    localTargetMins = newMinutes;
    onDailyTargetChange(localTargetHours * 60 + newMinutes);
  }

  function handleBreakHoursChange(e: Event) {
    const target = e.target as HTMLInputElement;
    const newHours = Math.max(0, Math.min(4, parseInt(target.value) || 0));
    localBreakHours = newHours;
    onBreakChange(newHours * 60 + localBreakMins);
  }

  function handleBreakMinutesChange(e: Event) {
    const target = e.target as HTMLInputElement;
    const newMinutes = Math.max(0, Math.min(59, parseInt(target.value) || 0));
    localBreakMins = newMinutes;
    onBreakChange(localBreakHours * 60 + newMinutes);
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
          value={localTargetHours}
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
          value={localTargetMins}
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
          value={localBreakHours}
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
          value={localBreakMins}
          onchange={handleBreakMinutesChange}
          class="w-16 px-2 py-1 text-sm bg-gray3 border border-gray6 rounded text-gray12 tabular-nums"
        />
        <span class="text-sm text-gray11">min</span>
      </div>
    </div>
    <p class="text-xs text-gray11">Lunch break duration used for predictions and auto-fill</p>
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
