import { getTodayISO } from '$lib/utils/formatDate';

// Reactive UI state using Svelte 5 runes
let selectedDate = $state(getTodayISO());
let showEntryForm = $state(false);
let editingEntryId = $state<string | null>(null);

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
  }
};
