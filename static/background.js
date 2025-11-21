// Background service worker for Clockinho
// Handles 9-hour auto-close alarm

const STORAGE_KEY = 'clockinho_data';
const AUTO_CLOSE_HOURS = 9;
const ALARM_NAME = 'clockinho-auto-close';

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

// Set up alarm to check every 15 minutes
chrome.alarms.create(ALARM_NAME, {
  periodInMinutes: 15
});

chrome.alarms.onAlarm.addListener((alarm) => {
  if (alarm.name === ALARM_NAME) {
    checkAutoClose();
  }
});

// Also check on service worker startup
checkAutoClose();
