// Content script for Beefor auto-fill
// Injected into app.beefor.io/time-sheet-beefor/lancamentos

const STORAGE_KEY = 'clockinho_data';

/**
 * Get entries from chrome storage
 */
async function getEntries() {
  const result = await chrome.storage.local.get(STORAGE_KEY);
  return result[STORAGE_KEY]?.entries || [];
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
 * Sleep helper
 */
function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * Auto-fill a specific day
 * @param {string} targetDate - Date in DD/MM/YYYY format
 */
async function autoFillDay(targetDate) {
  console.log('[Clockinho] Starting auto-fill for day:', targetDate);

  const entries = await getEntries();
  const grouped = groupEntriesByDate(entries);
  const dayEntries = grouped[targetDate];

  if (!dayEntries || dayEntries.length === 0) {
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
      console.log(`[Clockinho] Found row for ${targetDate}, clearing and filling with ${dayEntries.length} entries`);

      // Focus row and clear existing data first
      focusRow(row);
      await sleep(500);
      clearAndSave(row);
      await sleep(1000); // Wait for clear to save

      // Focus again and fill with new data
      focusRow(row);
      await sleep(500);

      if (fillAndSave(row, dayEntries)) {
        console.log('[Clockinho] Day filled successfully');
        return { filled: 1, skipped: 0, total: 1 };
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
 */
async function autoFillMonth(year, month) {
  console.log('[Clockinho] Starting auto-fill for month:', year, month);

  const entries = await getEntries();
  const grouped = groupEntriesByDate(entries);

  // Filter dates that belong to the target month
  const monthDates = Object.keys(grouped).filter(dateStr => {
    const [day, m, y] = dateStr.split('/').map(Number);
    return y === year && m === month;
  });

  console.log('[Clockinho] Found', monthDates.length, 'days with data in this month');

  if (monthDates.length === 0) {
    return { filled: 0, skipped: 0, total: 0, error: 'No entries for this month' };
  }

  const rows = findDayRows();
  console.log('[Clockinho] Found rows in Beefor:', rows.length);

  let filled = 0;
  let skipped = 0;

  // Process rows sequentially with delay between saves
  for (let i = 0; i < rows.length; i++) {
    const row = rows[i];
    const date = getRowDate(row);
    if (!date) {
      console.log(`[Clockinho] Row ${i}: no date found`);
      continue;
    }

    const dayEntries = grouped[date];
    if (!dayEntries || dayEntries.length === 0) {
      skipped++;
      continue;
    }

    // Check if this date belongs to the target month
    const [day, m, y] = date.split('/').map(Number);
    if (y !== year || m !== month) {
      skipped++;
      continue;
    }

    console.log(`[Clockinho] Clearing and filling date ${date} with ${dayEntries.length} entries`);

    // Clear existing data first
    focusRow(row);
    await sleep(500);
    clearAndSave(row);
    await sleep(1000); // Wait for clear to save

    // Focus again and fill with new data
    focusRow(row);
    await sleep(500);

    if (fillAndSave(row, dayEntries)) {
      filled++;
      // Wait 1s between saves to avoid overwhelming the server
      await sleep(1000);
    }
  }

  console.log(`[Clockinho] Result: filled=${filled}, skipped=${skipped}, total=${rows.length}`);
  return { filled, skipped, total: rows.length };
}

// Listen for messages from popup/background
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === 'beefor-autofill-day') {
    const { date } = message;
    if (!date) {
      sendResponse({ error: 'Date is required' });
      return true;
    }
    autoFillDay(date).then(result => {
      sendResponse(result);
    }).catch(err => {
      sendResponse({ error: err.message });
    });
    return true; // Keep channel open for async response
  }

  if (message.action === 'beefor-autofill-month') {
    const { year, month } = message;
    if (!year || !month) {
      sendResponse({ error: 'Year and month are required' });
      return true;
    }
    autoFillMonth(year, month).then(result => {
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
