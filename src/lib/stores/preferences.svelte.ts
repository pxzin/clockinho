import { type UserPreferences, defaultPreferences } from '$lib/types';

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
      if (isExtensionContext()) {
        const result = await chrome.storage.local.get(PREFS_KEY);
        preferences = result[PREFS_KEY] || defaultPreferences;
      } else {
        const data = localStorage.getItem(PREFS_KEY);
        preferences = data ? JSON.parse(data) : defaultPreferences;
      }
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

  return {
    get preferences() { return preferences; },
    get loading() { return loading; },
    load,
    save,
    updateTheme,
    updateAutoClockIn,
    updateAutoClockOut,
    updateDailyTarget,
    updateDefaultBreak
  };
}

export const preferencesStore = createPreferencesStore();
