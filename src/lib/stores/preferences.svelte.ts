import { type UserPreferences, defaultPreferences } from '$lib/types';
import { isValidTimeFormat, compareTime } from '$lib/services/timeCalculations';

const PREFS_KEY = 'clockinho_preferences';

function isExtensionContext(): boolean {
  return typeof chrome !== 'undefined' && !!chrome.storage?.local && !!chrome.runtime?.id;
}

function createPreferencesStore() {
  let preferences = $state<UserPreferences>(defaultPreferences);
  let loading = $state(true);

  async function load(): Promise<void> {
    loading = true;
    try {
      let loaded: Partial<UserPreferences> | null = null;
      if (isExtensionContext()) {
        const result = await chrome.storage.local.get(PREFS_KEY);
        loaded = result[PREFS_KEY] || null;
      } else {
        const data = localStorage.getItem(PREFS_KEY);
        loaded = data ? JSON.parse(data) : null;
      }
      // Merge with defaults to ensure new fields exist
      preferences = loaded ? { ...defaultPreferences, ...loaded } : defaultPreferences;
    } catch {
      preferences = defaultPreferences;
    }
    loading = false;
  }

  async function save(newPrefs: UserPreferences): Promise<void> {
    preferences = newPrefs;
    if (isExtensionContext()) {
      await chrome.storage.local.set({ [PREFS_KEY]: newPrefs });
    } else {
      localStorage.setItem(PREFS_KEY, JSON.stringify(newPrefs));
    }
  }

  async function updateTheme(theme: UserPreferences['theme']): Promise<void> {
    await save({ ...preferences, theme });
  }

  async function updateAutoClockIn(config: UserPreferences['autoClockIn']): Promise<void> {
    await save({ ...preferences, autoClockIn: config });
  }

  async function updateAutoClockOut(config: UserPreferences['autoClockOut']): Promise<void> {
    await save({ ...preferences, autoClockOut: config });
  }

  async function updateDailyTarget(minutes: number): Promise<void> {
    await save({ ...preferences, dailyTargetMinutes: minutes });
  }

  async function updateDefaultBreak(minutes: number): Promise<void> {
    await save({ ...preferences, defaultBreakMinutes: minutes });
  }

  async function updateWorkStartTime(time: string): Promise<void> {
    if (!isValidTimeFormat(time)) {
      throw new Error(`Invalid time format: ${time}. Expected HH:MM.`);
    }
    await save({ ...preferences, workStartTime: time });
  }

  async function updateWorkEndTime(time: string): Promise<void> {
    if (!isValidTimeFormat(time)) {
      throw new Error(`Invalid time format: ${time}. Expected HH:MM.`);
    }
    if (compareTime(time, preferences.workStartTime) <= 0) {
      throw new Error(`End time (${time}) must be after start time (${preferences.workStartTime}).`);
    }
    await save({ ...preferences, workEndTime: time });
  }

  async function updateRandomnessThreshold(minutes: number): Promise<void> {
    if (minutes < 0 || minutes > 60) {
      throw new Error(`Randomness threshold must be between 0 and 60 minutes. Got: ${minutes}`);
    }
    await save({ ...preferences, randomnessThresholdMinutes: minutes });
  }

  return {
    get preferences() { return preferences; },
    get loading() { return loading; },
    load,
    save,
    updateTheme,
    updateAutoClockIn,
    updateAutoClockOut,
    updateDailyTarget,
    updateDefaultBreak,
    updateWorkStartTime,
    updateWorkEndTime,
    updateRandomnessThreshold
  };
}

export const preferencesStore = createPreferencesStore();
