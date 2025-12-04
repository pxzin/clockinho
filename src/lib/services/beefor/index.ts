/**
 * Beefor integration service
 * Handles communication with the Beefor content script
 */

export interface BeeforFillResult {
  filled: number;
  skipped: number;
  total: number;
  error?: string;
}

/**
 * Check if we can communicate with Beefor page
 */
export async function checkBeeforPage(): Promise<boolean> {
  if (typeof chrome === 'undefined' || !chrome.tabs) {
    return false;
  }

  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!tab?.id || !tab.url?.includes('app.beefor.io/time-sheet-beefor')) {
      return false;
    }

    const response = await chrome.tabs.sendMessage(tab.id, { action: 'beefor-check' });
    return response?.isLancamentos ?? false;
  } catch {
    return false;
  }
}

/**
 * Trigger auto-fill for a specific day on the Beefor page
 * @param date - Date in YYYY-MM-DD format (ISO)
 */
export async function triggerAutoFillDay(date: string): Promise<BeeforFillResult> {
  if (typeof chrome === 'undefined' || !chrome.tabs) {
    return { filled: 0, skipped: 0, total: 0, error: 'Not running as extension' };
  }

  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!tab?.id) {
      return { filled: 0, skipped: 0, total: 0, error: 'No active tab' };
    }

    // Convert YYYY-MM-DD to DD/MM/YYYY for Beefor
    const [year, month, day] = date.split('-');
    const beeforDate = `${day}/${month}/${year}`;

    const response = await chrome.tabs.sendMessage(tab.id, {
      action: 'beefor-autofill-day',
      date: beeforDate
    });

    if (response?.error) {
      return { filled: 0, skipped: 0, total: 0, error: response.error };
    }

    return {
      filled: response?.filled ?? 0,
      skipped: response?.skipped ?? 0,
      total: response?.total ?? 0
    };
  } catch (err) {
    return {
      filled: 0,
      skipped: 0,
      total: 0,
      error: err instanceof Error ? err.message : 'Failed to communicate with Beefor page'
    };
  }
}

/**
 * Trigger auto-fill for an entire month on the Beefor page
 * @param year - Year (e.g., 2025)
 * @param month - Month (0-indexed, 0 = January, 11 = December)
 */
export async function triggerAutoFillMonth(year: number, month: number): Promise<BeeforFillResult> {
  if (typeof chrome === 'undefined' || !chrome.tabs) {
    return { filled: 0, skipped: 0, total: 0, error: 'Not running as extension' };
  }

  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!tab?.id) {
      return { filled: 0, skipped: 0, total: 0, error: 'No active tab' };
    }

    // Convert from 0-indexed (JS Date) to 1-indexed (DD/MM/YYYY format)
    const response = await chrome.tabs.sendMessage(tab.id, {
      action: 'beefor-autofill-month',
      year,
      month: month + 1
    });

    if (response?.error) {
      return { filled: 0, skipped: 0, total: 0, error: response.error };
    }

    return {
      filled: response?.filled ?? 0,
      skipped: response?.skipped ?? 0,
      total: response?.total ?? 0
    };
  } catch (err) {
    return {
      filled: 0,
      skipped: 0,
      total: 0,
      error: err instanceof Error ? err.message : 'Failed to communicate with Beefor page'
    };
  }
}
