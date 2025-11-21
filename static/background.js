// Background service worker for Clockinho
// Handles 9-hour auto-close alarm and auto clock-in/out

const STORAGE_KEY = 'clockinho_data';
const PREFS_KEY = 'clockinho_preferences';
const AUTO_CLOSE_HOURS = 9;
const ALARM_NAME = 'clockinho-auto-close';
const AUTO_CLOCK_ALARM = 'clockinho-auto-clock';

// Check for entries that need auto-closing
async function checkAutoClose() {
  const result = await chrome.storage.local.get(STORAGE_KEY);
  const data = result[STORAGE_KEY];

  if (!data || !data.entries) return;

  const now = Date.now();
  const autoCloseMs = AUTO_CLOSE_HOURS * 60 * 60 * 1000;
  let updated = false;

  const entries = data.entries.map(entry => {
    if (entry.status === 'active') {
      const startTime = new Date(entry.startTime).getTime();
      if (now - startTime >= autoCloseMs) {
        updated = true;
        return {
          ...entry,
          endTime: new Date(startTime + autoCloseMs).toISOString(),
          status: 'incomplete',
          updatedAt: new Date().toISOString()
        };
      }
    }
    return entry;
  });

  if (updated) {
    await chrome.storage.local.set({
      [STORAGE_KEY]: { ...data, entries }
    });
    console.log('[Clockinho] Auto-closed entries after 9 hours');
  }
}

// Check for auto clock-in/out based on preferences
async function checkAutoClock() {
  const prefsResult = await chrome.storage.local.get(PREFS_KEY);
  const prefs = prefsResult[PREFS_KEY];
  if (!prefs) return;

  const now = new Date();
  const currentTime = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  const currentDay = now.getDay(); // 0=Sunday, 6=Saturday

  const dataResult = await chrome.storage.local.get(STORAGE_KEY);
  const data = dataResult[STORAGE_KEY] || { entries: [], version: 1 };
  const hasActiveEntry = data.entries.some(e => e.status === 'active');

  // Auto clock-in check
  if (prefs.autoClockIn?.enabled && prefs.autoClockIn?.time) {
    const isEnabledDay = prefs.autoClockIn.weekdays?.includes(currentDay);
    if (isEnabledDay && currentTime === prefs.autoClockIn.time && !hasActiveEntry) {
      const newEntry = {
        id: crypto.randomUUID(),
        startTime: now.toISOString(),
        endTime: null,
        status: 'active',
        createdAt: now.toISOString(),
        updatedAt: now.toISOString()
      };
      data.entries.push(newEntry);
      await chrome.storage.local.set({ [STORAGE_KEY]: data });
      console.log('[Clockinho] Auto clock-in triggered');
    }
  }

  // Auto clock-out check
  if (prefs.autoClockOut?.enabled && prefs.autoClockOut?.time) {
    if (currentTime === prefs.autoClockOut.time && hasActiveEntry) {
      const entries = data.entries.map(entry => {
        if (entry.status === 'active') {
          return {
            ...entry,
            endTime: now.toISOString(),
            status: 'complete',
            updatedAt: now.toISOString()
          };
        }
        return entry;
      });
      await chrome.storage.local.set({ [STORAGE_KEY]: { ...data, entries } });
      console.log('[Clockinho] Auto clock-out triggered');
    }
  }
}

// Set up alarm to check every 15 minutes
chrome.alarms.create(ALARM_NAME, {
  periodInMinutes: 15
});

// Set up alarm to check auto clock-in/out every minute
chrome.alarms.create(AUTO_CLOCK_ALARM, {
  periodInMinutes: 1
});

chrome.alarms.onAlarm.addListener((alarm) => {
  if (alarm.name === ALARM_NAME) {
    checkAutoClose();
  } else if (alarm.name === AUTO_CLOCK_ALARM) {
    checkAutoClock();
  }
});

// Also check on service worker startup
checkAutoClose();
checkAutoClock();
