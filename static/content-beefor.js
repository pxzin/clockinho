// Content script for Beefor auto-fill
// Injected into app.beefor.io/time-sheet-beefor/lancamentos

const STORAGE_KEY = 'clockinho_data';
const PREFS_KEY = 'clockinho_preferences';

// Default preferences (should match src/lib/types/index.ts)
const DEFAULT_PREFERENCES = {
  workStartTime: '09:00',
  workEndTime: '18:00',
  randomnessThresholdMinutes: 30,
  defaultBreakMinutes: 60
};

/**
 * Get preferences from chrome storage
 */
async function getPreferences() {
  const result = await chrome.storage.local.get(PREFS_KEY);
  return { ...DEFAULT_PREFERENCES, ...result[PREFS_KEY] };
}

/**
 * Get entries from chrome storage
 */
async function getEntries() {
  const result = await chrome.storage.local.get(STORAGE_KEY);
  return result[STORAGE_KEY]?.entries || [];
}

/**
 * Apply random offset to a time string in HH:MM format
 * @param {string} baseTime - Time in HH:MM format
 * @param {number} maxOffsetMinutes - Maximum offset in minutes
 * @param {'before' | 'after'} direction - 'before' subtracts, 'after' adds
 * @returns {string} Adjusted time in HH:MM format
 */
function applyRandomOffset(baseTime, maxOffsetMinutes, direction) {
  const [hours, minutes] = baseTime.split(':').map(Number);
  const offset = Math.floor(Math.random() * (maxOffsetMinutes + 1));

  let totalMinutes = hours * 60 + minutes;

  if (direction === 'before') {
    totalMinutes -= offset;
  } else {
    totalMinutes += offset;
  }

  // Clamp to valid range (00:00 - 23:59)
  totalMinutes = Math.max(0, Math.min(totalMinutes, 23 * 60 + 59));

  const newHours = Math.floor(totalMinutes / 60);
  const newMins = totalMinutes % 60;

  return `${String(newHours).padStart(2, '0')}:${String(newMins).padStart(2, '0')}`;
}

/**
 * Add minutes to a time string in HH:MM format
 * @param {string} time - Time in HH:MM format
 * @param {number} minutesToAdd - Minutes to add (can be negative)
 * @returns {string} New time in HH:MM format
 */
function addMinutes(time, minutesToAdd) {
  const [hours, minutes] = time.split(':').map(Number);
  let totalMinutes = hours * 60 + minutes + minutesToAdd;

  // Clamp to valid range (00:00 - 23:59)
  totalMinutes = Math.max(0, Math.min(totalMinutes, 23 * 60 + 59));

  const newHours = Math.floor(totalMinutes / 60);
  const newMins = totalMinutes % 60;

  return `${String(newHours).padStart(2, '0')}:${String(newMins).padStart(2, '0')}`;
}

/**
 * Generate randomized work schedule times for a day
 * @param {object} prefs - User preferences
 * @returns {{entrada: string, saidaAlmoco: string, voltaAlmoco: string, saida: string}}
 */
function generateWorkTimes(prefs) {
  const { workStartTime, workEndTime, randomnessThresholdMinutes, defaultBreakMinutes } = prefs;

  // Entry time: workStartTime with random offset before
  const entrada = applyRandomOffset(workStartTime, randomnessThresholdMinutes, 'before');

  // Exit time: workEndTime with random offset after
  const saida = applyRandomOffset(workEndTime, randomnessThresholdMinutes, 'after');

  // Lunch break: centered around 12:00 with slight random variation
  const lunchStartBase = '12:00';
  const lunchVariation = Math.floor(Math.random() * 31) - 15; // -15 to +15 minutes
  const saidaAlmoco = addMinutes(lunchStartBase, lunchVariation);
  const voltaAlmoco = addMinutes(saidaAlmoco, defaultBreakMinutes);

  return { entrada, saidaAlmoco, voltaAlmoco, saida };
}

/**
 * Group entries by date (local date string DD/MM/YYYY)
 * Only includes complete entries with valid endTime
 */
function groupEntriesByDate(entries) {
  const grouped = {};
  entries.forEach(entry => {
    // Skip entries that are not complete OR don't have an endTime
    if (entry.status !== 'complete' || !entry.endTime) {
      console.log('[Clockinho] Skipping incomplete entry:', entry.status, entry.startTime, entry.endTime);
      return;
    }
    const date = new Date(entry.startTime);
    const dateStr = `${String(date.getDate()).padStart(2, '0')}/${String(date.getMonth() + 1).padStart(2, '0')}/${date.getFullYear()}`;
    if (!grouped[dateStr]) grouped[dateStr] = [];
    grouped[dateStr].push(entry);
  });
  // Sort entries within each day by start time
  Object.keys(grouped).forEach(date => {
    grouped[date].sort((a, b) => new Date(a.startTime) - new Date(b.startTime));
  });
  return grouped;
}

/**
 * Format time as HH:MM
 */
function formatTime(isoString) {
  const date = new Date(isoString);
  return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
}

/**
 * Find all day rows in Beefor
 */
function findDayRows() {
  return document.querySelectorAll('.row-apontamento');
}

/**
 * Get date from a row
 */
function getRowDate(row) {
  // Search all elements for date pattern DD/MM/YYYY
  const text = row.textContent;
  const match = text.match(/(\d{2}\/\d{2}\/\d{4})/);
  if (match) return match[1];
  return null;
}

/**
 * Get time inputs from a row
 * Order: Entrada, Int1, Ret1, Int2, Ret2, Saída
 */
function getRowTimeInputs(row) {
  return row.querySelectorAll('input[type="time"]');
}

/**
 * Set value on Angular Material input and trigger change
 */
function setInputValue(input, value) {
  if (!input || !value) return;

  // Set the value
  input.value = value;

  // Trigger events for Angular to detect the change
  input.dispatchEvent(new Event('input', { bubbles: true }));
  input.dispatchEvent(new Event('change', { bubbles: true }));
  input.dispatchEvent(new Event('blur', { bubbles: true }));
}

/**
 * Find and click the save button in a row
 */
function clickSaveButton(row) {
  const icons = row.querySelectorAll('mat-icon');
  for (const icon of icons) {
    if (icon.textContent.trim() === 'save') {
      const button = icon.closest('button');
      if (button) {
        button.click();
        console.log('[Clockinho] Clicked save button');
        return true;
      }
    }
  }
  return false;
}

/**
 * Clear all time inputs in a row and save
 */
function clearAndSave(row) {
  const inputs = getRowTimeInputs(row);
  if (inputs.length < 6) return false;

  // Clear all time inputs
  inputs.forEach(input => {
    setInputValue(input, '');
  });

  console.log('[Clockinho] Cleared all time fields');

  // Click save to persist the cleared fields
  clickSaveButton(row);
  return true;
}

/**
 * Focus a row by clicking on it (makes save button visible)
 */
function focusRow(row) {
  row.click();
  // Also try clicking the first input to ensure focus
  const firstInput = row.querySelector('input');
  if (firstInput) firstInput.focus();
}

/**
 * Fill a single row with entries and save (row should already be focused)
 * entries: array of TimeEntry objects for this day (sorted by startTime)
 * IMPORTANT: Only complete entries with valid endTime should be passed
 */
function fillAndSave(row, entries) {
  const inputs = getRowTimeInputs(row);
  if (inputs.length < 6) return false;

  // Filter out any incomplete entries (double check)
  const validEntries = entries.filter(e => e.status === 'complete' && e.endTime);
  if (validEntries.length === 0) {
    console.log('[Clockinho] No valid entries to fill');
    return false;
  }

  // [Entrada, Int1, Ret1, Int2, Ret2, Saída]
  // For 2 entries (morning + afternoon with lunch break):
  //   Entrada = entry1.startTime
  //   Int1 = entry1.endTime (lunch start)
  //   Ret1 = entry2.startTime (lunch end)
  //   Saída = entry2.endTime
  // For 1 entry (no lunch):
  //   Entrada = entry1.startTime
  //   Saída = entry1.endTime

  let filled = false;
  if (validEntries.length >= 2) {
    // Two entries = morning + afternoon with lunch
    setInputValue(inputs[0], formatTime(validEntries[0].startTime)); // Entrada
    setInputValue(inputs[1], formatTime(validEntries[0].endTime));   // Int 1 (lunch start)
    setInputValue(inputs[2], formatTime(validEntries[1].startTime)); // Ret 1 (lunch end)
    setInputValue(inputs[5], formatTime(validEntries[1].endTime));   // Saída
    filled = true;
  } else if (validEntries.length === 1) {
    // One entry = no lunch break
    setInputValue(inputs[0], formatTime(validEntries[0].startTime)); // Entrada
    setInputValue(inputs[5], formatTime(validEntries[0].endTime));   // Saída
    filled = true;
  }

  if (filled) {
    // Click save immediately
    clickSaveButton(row);
  }

  return filled;
}

/**
 * Fill a single row with generated work times based on preferences
 * Uses randomized times from the user's work schedule settings
 * @param {HTMLElement} row - The row element to fill
 * @param {object} prefs - User preferences
 * @returns {boolean} Whether filling succeeded
 */
function fillWithGeneratedTimes(row, prefs) {
  const inputs = getRowTimeInputs(row);
  if (inputs.length < 6) return false;

  // Generate randomized work times for this day
  const times = generateWorkTimes(prefs);

  console.log('[Clockinho] Generated times:', times);

  // [Entrada, Int1, Ret1, Int2, Ret2, Saída]
  setInputValue(inputs[0], times.entrada);       // Entrada
  setInputValue(inputs[1], times.saidaAlmoco);   // Int 1 (lunch start)
  setInputValue(inputs[2], times.voltaAlmoco);   // Ret 1 (lunch end)
  setInputValue(inputs[5], times.saida);         // Saída

  // Click save immediately
  clickSaveButton(row);
  return true;
}

/**
 * Sleep helper
 */
function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * Auto-fill a specific day
 * @param {string} targetDate - Date in DD/MM/YYYY format
 * @param {boolean} useGeneratedTimes - If true, use generated times from preferences instead of Clockinho data
 */
async function autoFillDay(targetDate, useGeneratedTimes = false) {
  console.log('[Clockinho] Starting auto-fill for day:', targetDate, 'useGeneratedTimes:', useGeneratedTimes);

  const prefs = await getPreferences();
  const entries = await getEntries();
  const grouped = groupEntriesByDate(entries);
  const dayEntries = grouped[targetDate];

  // Check if we have Clockinho data for this day
  const hasClockData = dayEntries && dayEntries.length > 0;

  if (!useGeneratedTimes && !hasClockData) {
    console.log('[Clockinho] No entries found for date:', targetDate);
    return { filled: 0, skipped: 0, total: 0, error: 'No entries for this day' };
  }

  const rows = findDayRows();
  console.log('[Clockinho] Found rows in Beefor:', rows.length);

  // Find the specific row for this date
  for (let i = 0; i < rows.length; i++) {
    const row = rows[i];
    const date = getRowDate(row);
    if (date === targetDate) {
      const fillSource = hasClockData && !useGeneratedTimes ? 'Clockinho data' : 'generated times';
      console.log(`[Clockinho] Found row for ${targetDate}, clearing and filling with ${fillSource}`);

      // Focus row and clear existing data first
      focusRow(row);
      await sleep(500);
      clearAndSave(row);
      await sleep(1000); // Wait for clear to save

      // Focus again and fill with new data
      focusRow(row);
      await sleep(500);

      let success = false;
      if (hasClockData && !useGeneratedTimes) {
        success = fillAndSave(row, dayEntries);
      } else {
        success = fillWithGeneratedTimes(row, prefs);
      }

      if (success) {
        console.log('[Clockinho] Day filled successfully');
        return { filled: 1, skipped: 0, total: 1, source: fillSource };
      } else {
        return { filled: 0, skipped: 0, total: 1, error: 'Failed to fill row' };
      }
    }
  }

  console.log('[Clockinho] Row not found for date:', targetDate);
  return { filled: 0, skipped: 0, total: 0, error: 'Day not found in Beefor' };
}

/**
 * Clear a specific day's time entries
 * @param {string} targetDate - Date in DD/MM/YYYY format
 */
// eslint-disable-next-line @typescript-eslint/no-unused-vars
async function clearDay(targetDate) {
  console.log('[Clockinho] Starting clear for day:', targetDate);

  const rows = findDayRows();
  console.log('[Clockinho] Found rows in Beefor:', rows.length);

  // Find the specific row for this date
  for (let i = 0; i < rows.length; i++) {
    const row = rows[i];
    const date = getRowDate(row);
    if (date === targetDate) {
      console.log(`[Clockinho] Found row for ${targetDate}, clearing...`);

      focusRow(row);
      await sleep(500);

      if (clearAndSave(row)) {
        console.log('[Clockinho] Day cleared successfully');
        return { cleared: 1, total: 1 };
      } else {
        return { cleared: 0, total: 1, error: 'Failed to clear row' };
      }
    }
  }

  console.log('[Clockinho] Row not found for date:', targetDate);
  return { cleared: 0, total: 0, error: 'Day not found in Beefor' };
}

/**
 * Auto-fill all days in a specific month
 * @param {number} year - Year (e.g., 2025)
 * @param {number} month - Month (1-12)
 * @param {boolean} useGeneratedTimes - If true, use generated times from preferences for days without Clockinho data
 */
async function autoFillMonth(year, month, useGeneratedTimes = false) {
  console.log('[Clockinho] Starting auto-fill for month:', year, month, 'useGeneratedTimes:', useGeneratedTimes);

  const prefs = await getPreferences();
  const entries = await getEntries();
  const grouped = groupEntriesByDate(entries);

  // Filter dates that belong to the target month
  const monthDates = Object.keys(grouped).filter(dateStr => {
    const [, m, y] = dateStr.split('/').map(Number);
    return y === year && m === month;
  });

  console.log('[Clockinho] Found', monthDates.length, 'days with Clockinho data in this month');

  const rows = findDayRows();
  console.log('[Clockinho] Found rows in Beefor:', rows.length);

  // If not using generated times and no data, return early
  if (!useGeneratedTimes && monthDates.length === 0) {
    return { filled: 0, skipped: 0, total: 0, error: 'No entries for this month' };
  }

  let filled = 0;
  let skipped = 0;
  let generated = 0;

  // Process rows sequentially with delay between saves
  for (let i = 0; i < rows.length; i++) {
    const row = rows[i];
    const date = getRowDate(row);
    if (!date) {
      console.log(`[Clockinho] Row ${i}: no date found`);
      continue;
    }

    // Check if this date belongs to the target month
    const [, m, y] = date.split('/').map(Number);
    if (y !== year || m !== month) {
      continue;
    }

    const dayEntries = grouped[date];
    const hasClockData = dayEntries && dayEntries.length > 0;

    // Skip if no Clockinho data and not using generated times
    if (!hasClockData && !useGeneratedTimes) {
      skipped++;
      continue;
    }

    const fillSource = hasClockData ? 'Clockinho data' : 'generated times';
    console.log(`[Clockinho] Clearing and filling date ${date} with ${fillSource}`);

    // Clear existing data first
    focusRow(row);
    await sleep(500);
    clearAndSave(row);
    await sleep(1000); // Wait for clear to save

    // Focus again and fill with new data
    focusRow(row);
    await sleep(500);

    let success = false;
    if (hasClockData) {
      success = fillAndSave(row, dayEntries);
    } else {
      success = fillWithGeneratedTimes(row, prefs);
      if (success) generated++;
    }

    if (success) {
      filled++;
      // Wait 1s between saves to avoid overwhelming the server
      await sleep(1000);
    }
  }

  console.log(`[Clockinho] Result: filled=${filled}, generated=${generated}, skipped=${skipped}, total=${rows.length}`);
  return { filled, generated, skipped, total: rows.length };
}

// Listen for messages from popup/background
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === 'beefor-autofill-day') {
    const { date, useGeneratedTimes } = message;
    if (!date) {
      sendResponse({ error: 'Date is required' });
      return true;
    }
    autoFillDay(date, useGeneratedTimes || false).then(result => {
      sendResponse(result);
    }).catch(err => {
      sendResponse({ error: err.message });
    });
    return true; // Keep channel open for async response
  }

  if (message.action === 'beefor-autofill-month') {
    const { year, month, useGeneratedTimes } = message;
    if (!year || !month) {
      sendResponse({ error: 'Year and month are required' });
      return true;
    }
    autoFillMonth(year, month, useGeneratedTimes || false).then(result => {
      sendResponse(result);
    }).catch(err => {
      sendResponse({ error: err.message });
    });
    return true; // Keep channel open for async response
  }

  if (message.action === 'beefor-check') {
    // Check if we're on the right page
    const isLancamentos = window.location.href.includes('time-sheet-beefor/lancamentos');
    sendResponse({ isLancamentos });
    return true;
  }
});

// Notify that content script is loaded
console.log('[Clockinho] Beefor content script loaded');
