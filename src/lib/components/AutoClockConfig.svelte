<script lang="ts">
  import type { UserPreferences } from '$lib/types';
  import { Input } from './primitives';
  import WeekdaySelector from './WeekdaySelector.svelte';

  interface Props {
    type: 'in' | 'out';
    config: UserPreferences['autoClockIn'] | UserPreferences['autoClockOut'];
    onChange: (config: UserPreferences['autoClockIn'] | UserPreferences['autoClockOut']) => void;
  }

  let { type, config, onChange }: Props = $props();

  function handleEnabledChange(e: Event) {
    const target = e.target as HTMLInputElement;
    onChange({ ...config, enabled: target.checked });
  }

  function handleTimeChange(value: string) {
    onChange({ ...config, time: value || null });
  }

  function handleWeekdaysChange(weekdays: number[]) {
    if ('weekdays' in config) {
      onChange({ ...config, weekdays });
    }
  }

  const isClockIn = $derived(type === 'in' && 'weekdays' in config);
</script>

<div class="flex flex-col gap-3 p-3 bg-gray2 rounded-lg">
  <div class="flex items-center gap-2">
    <input
      type="checkbox"
      id="auto-{type}-enabled"
      checked={config.enabled}
      onchange={handleEnabledChange}
      class="w-4 h-4"
    />
    <label for="auto-{type}-enabled" class="text-sm text-gray12">
      Auto Clock-{type === 'in' ? 'In' : 'Out'}
    </label>
  </div>

  {#if config.enabled}
    <div class="flex flex-col gap-2 pl-6">
      <div>
        <label for="auto-{type}-time" class="block text-sm text-gray11 mb-1">Time</label>
        <Input
          id="auto-{type}-time"
          type="time"
          value={config.time || ''}
          oninput={handleTimeChange}
        />
      </div>

      {#if isClockIn && 'weekdays' in config}
        <div>
          <span class="block text-sm text-gray11 mb-1">Weekdays</span>
          <WeekdaySelector value={config.weekdays} onChange={handleWeekdaysChange} />
        </div>
      {/if}
    </div>
  {/if}
</div>
