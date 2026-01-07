<script lang="ts">
  import { compareTime, isValidTimeFormat } from '$lib/services/timeCalculations';

  interface Props {
    /** Horário de início atual */
    startTime: string;
    /** Horário de fim atual */
    endTime: string;
    /** Limite de aleatoriedade atual */
    randomnessMinutes: number;
    /** Callback quando valores mudam */
    onUpdate: (values: {
      startTime: string;
      endTime: string;
      randomnessMinutes: number;
    }) => void;
    /** Se o componente está desabilitado */
    disabled?: boolean;
  }

  let { startTime, endTime, randomnessMinutes, onUpdate, disabled = false }: Props = $props();

  let localStartTime = $state(startTime);
  let localEndTime = $state(endTime);
  let localRandomness = $state(randomnessMinutes);
  let error = $state<string | null>(null);

  // Sync props to local state when props change
  $effect(() => {
    localStartTime = startTime;
  });

  $effect(() => {
    localEndTime = endTime;
  });

  $effect(() => {
    localRandomness = randomnessMinutes;
  });

  // Calculate preview ranges
  let entryRange = $derived(() => {
    if (!isValidTimeFormat(localStartTime)) return null;
    const [h, m] = localStartTime.split(':').map(Number);
    const totalMins = h * 60 + m;
    const earliestMins = Math.max(0, totalMins - localRandomness);
    const earliestH = Math.floor(earliestMins / 60);
    const earliestM = earliestMins % 60;
    const earliest = `${String(earliestH).padStart(2, '0')}:${String(earliestM).padStart(2, '0')}`;
    return `${earliest}-${localStartTime}`;
  });

  let exitRange = $derived(() => {
    if (!isValidTimeFormat(localEndTime)) return null;
    const [h, m] = localEndTime.split(':').map(Number);
    const totalMins = h * 60 + m;
    const latestMins = Math.min(23 * 60 + 59, totalMins + localRandomness);
    const latestH = Math.floor(latestMins / 60);
    const latestM = latestMins % 60;
    const latest = `${String(latestH).padStart(2, '0')}:${String(latestM).padStart(2, '0')}`;
    return `${localEndTime}-${latest}`;
  });

  function validateAndUpdate() {
    error = null;

    if (!isValidTimeFormat(localStartTime)) {
      error = 'Formato de horário de início inválido (use HH:MM)';
      return;
    }

    if (!isValidTimeFormat(localEndTime)) {
      error = 'Formato de horário de fim inválido (use HH:MM)';
      return;
    }

    if (compareTime(localEndTime, localStartTime) <= 0) {
      error = 'Horário de fim deve ser após o horário de início';
      return;
    }

    onUpdate({
      startTime: localStartTime,
      endTime: localEndTime,
      randomnessMinutes: localRandomness
    });
  }

  function handleStartTimeChange(e: Event) {
    const target = e.target as HTMLInputElement;
    localStartTime = target.value;
    validateAndUpdate();
  }

  function handleEndTimeChange(e: Event) {
    const target = e.target as HTMLInputElement;
    localEndTime = target.value;
    validateAndUpdate();
  }

  function handleRandomnessChange(e: Event) {
    const target = e.target as HTMLInputElement;
    localRandomness = Math.max(0, Math.min(60, parseInt(target.value) || 0));
    validateAndUpdate();
  }
</script>

<div class="flex flex-col gap-4">
  <fieldset class="flex flex-col gap-2" {disabled}>
    <legend class="text-sm font-medium text-gray12">Work Schedule</legend>

    <div class="flex items-center gap-4">
      <div class="flex items-center gap-2">
        <label for="work-start-time" class="text-sm text-gray11">Start:</label>
        <input
          id="work-start-time"
          type="time"
          value={localStartTime}
          onchange={handleStartTimeChange}
          {disabled}
          class="px-2 py-1 text-sm bg-gray3 border border-gray6 rounded text-gray12 tabular-nums disabled:opacity-50"
        />
      </div>

      <div class="flex items-center gap-2">
        <label for="work-end-time" class="text-sm text-gray11">End:</label>
        <input
          id="work-end-time"
          type="time"
          value={localEndTime}
          onchange={handleEndTimeChange}
          {disabled}
          class="px-2 py-1 text-sm bg-gray3 border border-gray6 rounded text-gray12 tabular-nums disabled:opacity-50"
        />
      </div>
    </div>

    {#if error}
      <p class="text-xs text-red11">{error}</p>
    {/if}

    <p class="text-xs text-gray11">Expected work hours for Beefor auto-fill</p>
  </fieldset>

  <fieldset class="flex flex-col gap-2" {disabled}>
    <legend class="text-sm font-medium text-gray12">Randomness Threshold</legend>

    <div class="flex items-center gap-3">
      <input
        id="randomness-slider"
        type="range"
        min="0"
        max="60"
        value={localRandomness}
        oninput={handleRandomnessChange}
        {disabled}
        class="flex-1 h-2 bg-gray6 rounded-lg appearance-none cursor-pointer disabled:opacity-50"
      />
      <div class="flex items-center gap-1 min-w-16">
        <input
          id="randomness-input"
          type="number"
          min="0"
          max="60"
          value={localRandomness}
          onchange={handleRandomnessChange}
          {disabled}
          class="w-12 px-2 py-1 text-sm bg-gray3 border border-gray6 rounded text-gray12 tabular-nums disabled:opacity-50"
        />
        <span class="text-sm text-gray11">min</span>
      </div>
    </div>

    <p class="text-xs text-gray11">Random variation applied to entry/exit times</p>
  </fieldset>

  {#if entryRange() && exitRange()}
    <div class="p-3 bg-gray2 border border-gray6 rounded">
      <p class="text-xs font-medium text-gray11 mb-2">Preview (with randomness)</p>
      <div class="flex flex-col gap-1 text-sm text-gray12">
        <p>Entry: <span class="font-mono tabular-nums">{entryRange()}</span></p>
        <p>Exit: <span class="font-mono tabular-nums">{exitRange()}</span></p>
      </div>
    </div>
  {/if}
</div>

<style>
  input[type="range"]::-webkit-slider-thumb {
    -webkit-appearance: none;
    appearance: none;
    width: 16px;
    height: 16px;
    border-radius: 50%;
    background: var(--blue9, #3b82f6);
    cursor: pointer;
  }

  input[type="range"]::-moz-range-thumb {
    width: 16px;
    height: 16px;
    border-radius: 50%;
    background: var(--blue9, #3b82f6);
    cursor: pointer;
    border: none;
  }
</style>
