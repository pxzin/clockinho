import { getTodayISO } from '$lib/utils/formatDate';

// Reactive UI state using Svelte 5 runes
let selectedDate = $state(getTodayISO());
let showEntryForm = $state(false);
let editingEntryId = $state<string | null>(null);
let viewMode = $state<'day' | 'month'>('day');
let selectedYear = $state(new Date().getFullYear());
let selectedMonth = $state(new Date().getMonth());

/**
 * UI state store with Svelte 5 runes
 */
export const uiStore = {
  /** Get selected date (YYYY-MM-DD) */
  get selectedDate() {
    return selectedDate;
  },

  /** Set selected date */
  set selectedDate(date: string) {
    selectedDate = date;
  },

  /** Get whether entry form is visible */
  get showEntryForm() {
    return showEntryForm;
  },

  /** Get ID of entry being edited (null if creating new) */
  get editingEntryId() {
    return editingEntryId;
  },

  /** Navigate to previous day */
  previousDay() {
    const date = new Date(selectedDate + 'T12:00:00');
    date.setDate(date.getDate() - 1);
    selectedDate = date.toLocaleDateString('en-CA');
  },

  /** Navigate to next day */
  nextDay() {
    const date = new Date(selectedDate + 'T12:00:00');
    date.setDate(date.getDate() + 1);
    selectedDate = date.toLocaleDateString('en-CA');
  },

  /** Go to today */
  goToToday() {
    selectedDate = getTodayISO();
  },

  /** Open entry form for creating new entry */
  openCreateForm() {
    editingEntryId = null;
    showEntryForm = true;
  },

  /** Open entry form for editing existing entry */
  openEditForm(entryId: string) {
    editingEntryId = entryId;
    showEntryForm = true;
  },

  /** Close entry form */
  closeForm() {
    showEntryForm = false;
    editingEntryId = null;
  },

  /** Get current view mode */
  get viewMode() {
    return viewMode;
  },

  /** Set view mode */
  set viewMode(mode: 'day' | 'month') {
    viewMode = mode;
  },

  /** Get selected year for month view */
  get selectedYear() {
    return selectedYear;
  },

  /** Get selected month for month view (0-indexed) */
  get selectedMonth() {
    return selectedMonth;
  },

  /** Set month and year */
  setMonth(year: number, month: number) {
    selectedYear = year;
    selectedMonth = month;
  },

  /** Toggle between day and month view */
  toggleViewMode() {
    viewMode = viewMode === 'day' ? 'month' : 'day';
  },

  /** Navigate from calendar day to day view */
  selectDayFromCalendar(date: string) {
    selectedDate = date;
    viewMode = 'day';
  }
};
