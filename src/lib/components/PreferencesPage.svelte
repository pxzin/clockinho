<script lang="ts">
  import type { UserPreferences } from '$lib/types';
  import { preferencesStore } from '$lib/stores/preferences.svelte';
  import { Card, Button } from './primitives';
  import ThemeSelector from './ThemeSelector.svelte';
  import AutoClockConfig from './AutoClockConfig.svelte';
  import DailyTargetConfig from './DailyTargetConfig.svelte';
  import WorkScheduleConfig from './WorkScheduleConfig.svelte';

  interface Props {
    onClose: () => void;
  }

  let { onClose }: Props = $props();

  function handleThemeChange(theme: UserPreferences['theme']) {
    preferencesStore.updateTheme(theme);
    applyTheme(theme);
  }

  function handleAutoClockInChange(config: UserPreferences['autoClockIn'] | UserPreferences['autoClockOut']) {
    preferencesStore.updateAutoClockIn(config as UserPreferences['autoClockIn']);
  }

  function handleAutoClockOutChange(config: UserPreferences['autoClockIn'] | UserPreferences['autoClockOut']) {
    preferencesStore.updateAutoClockOut(config as UserPreferences['autoClockOut']);
  }

  function handleDailyTargetChange(minutes: number) {
    preferencesStore.updateDailyTarget(minutes);
  }

  function handleBreakChange(minutes: number) {
    preferencesStore.updateDefaultBreak(minutes);
  }

  function handleWorkScheduleUpdate(values: {
    startTime: string;
    endTime: string;
    randomnessMinutes: number;
  }) {
    preferencesStore.updateWorkStartTime(values.startTime);
    preferencesStore.updateWorkEndTime(values.endTime);
    preferencesStore.updateRandomnessThreshold(values.randomnessMinutes);
  }

  function applyTheme(theme: UserPreferences['theme']) {
    const root = document.documentElement;
    if (theme === 'system') {
      const isDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      root.classList.toggle('dark', isDark);
    } else {
      root.classList.toggle('dark', theme === 'dark');
    }
  }
</script>

<Card class="p-4">
  <div class="flex justify-between items-center mb-4">
    <h2 class="text-lg font-semibold text-gray12">Preferences</h2>
    <Button variant="ghost" onclick={onClose}>Close</Button>
  </div>

  <div class="flex flex-col gap-4">
    <ThemeSelector
      value={preferencesStore.preferences.theme}
      onChange={handleThemeChange}
    />

    <DailyTargetConfig
      dailyTargetMinutes={preferencesStore.preferences.dailyTargetMinutes}
      defaultBreakMinutes={preferencesStore.preferences.defaultBreakMinutes}
      onDailyTargetChange={handleDailyTargetChange}
      onBreakChange={handleBreakChange}
    />

    <WorkScheduleConfig
      startTime={preferencesStore.preferences.workStartTime}
      endTime={preferencesStore.preferences.workEndTime}
      randomnessMinutes={preferencesStore.preferences.randomnessThresholdMinutes}
      onUpdate={handleWorkScheduleUpdate}
    />

    <AutoClockConfig
      type="in"
      config={preferencesStore.preferences.autoClockIn}
      onChange={handleAutoClockInChange}
    />

    <AutoClockConfig
      type="out"
      config={preferencesStore.preferences.autoClockOut}
      onChange={handleAutoClockOutChange}
    />
  </div>
</Card>
