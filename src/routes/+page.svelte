<script lang="ts">
  import {
    Header,
    Clock,
    ClockInButton,
    DateSelector,
    DayEntries,
    Card,
    Button,
    LoadingState,
    ErrorState,
    EntryForm,
    PreferencesPage,
    MonthCalendar,
    MonthSelector
  } from '$lib/components';
  import { entriesStore } from '$lib/stores/entries.svelte';
  import { uiStore } from '$lib/stores/ui.svelte';
  import { preferencesStore } from '$lib/stores/preferences.svelte';
  import { createDailyRecord, getDaysWithData, getEntriesForMonth, calculateTotalMinutes, getLocalDate } from '$lib/services/timeCalculations';
  import { storageService } from '$lib/services/storage';
  import { checkBeeforPage, triggerAutoFillDay, triggerAutoFillMonth } from '$lib/services/beefor';
  import { OverlapError } from '$lib/types';
  import { untrack } from 'svelte';
  import { getTodayISO } from '$lib/utils/formatDate';

  let showAddForm = $state(false);
  let editingEntryId = $state<string | null>(null);
  let formError = $state('');
  let showPreferences = $state(false);
  let storageWarning = $state(false);
  let beeforAvailable = $state(false);
  let beeforStatus = $state('');

  $effect(() => {
    untrack(() => {
      entriesStore.load();
      preferencesStore.load();
      checkStorageQuota();
      checkBeefor();
    });
  });

  async function checkBeefor() {
    beeforAvailable = await checkBeeforPage();
  }

  async function checkStorageQuota() {
    const quota = await storageService.getStorageQuota();
    storageWarning = quota.warning;
  }

  async function handleBeeforFillDay() {
    beeforStatus = 'Filling day...';
    const result = await triggerAutoFillDay(uiStore.selectedDate);
    if (result.error) {
      beeforStatus = `Error: ${result.error}`;
    } else {
      beeforStatus = result.filled > 0 ? 'Day filled!' : 'No entries for this day';
    }
    setTimeout(() => { beeforStatus = ''; }, 3000);
  }

  async function handleBeeforFillMonth() {
    beeforStatus = 'Filling month...';
    const result = await triggerAutoFillMonth(uiStore.selectedYear, uiStore.selectedMonth);
    if (result.error) {
      beeforStatus = `Error: ${result.error}`;
    } else {
      beeforStatus = `Filled ${result.filled} days`;
    }
    setTimeout(() => { beeforStatus = ''; }, 3000);
  }

  $effect(() => {
    applyTheme(preferencesStore.preferences.theme);
  });

  function applyTheme(theme: 'light' | 'dark' | 'system') {
    const root = document.documentElement;
    if (theme === 'system') {
      const isDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      root.classList.toggle('dark', isDark);
    } else {
      root.classList.toggle('dark', theme === 'dark');
    }
  }

  function handleDateChange(date: string) {
    uiStore.selectedDate = date;
  }

  async function handleClockIn() {
    try {
      await entriesStore.clockIn();
    } catch (e) {
      console.error('Clock in failed:', e);
    }
  }

  async function handleClockOut() {
    try {
      await entriesStore.clockOut();
    } catch (e) {
      console.error('Clock out failed:', e);
    }
  }

  function handleEdit(id: string) {
    editingEntryId = id;
    showAddForm = false;
    formError = '';
  }

  async function handleDelete(id: string) {
    if (confirm('Delete this entry?')) {
      try {
        await entriesStore.deleteEntry(id);
      } catch (e) {
        console.error('Delete failed:', e);
      }
    }
  }

  async function handleSaveEntry(startTime: string, endTime: string | null) {
    formError = '';
    try {
      if (editingEntryId) {
        await entriesStore.updateEntry(editingEntryId, { startTime, endTime, status: endTime ? 'complete' : 'active' });
        editingEntryId = null;
      } else {
        await entriesStore.createEntry(startTime, endTime, endTime ? 'complete' : 'active');
        showAddForm = false;
      }
    } catch (e) {
      if (e instanceof OverlapError) {
        formError = 'This entry overlaps with an existing entry';
      } else {
        formError = e instanceof Error ? e.message : 'Failed to save entry';
      }
    }
  }

  function handleCancelForm() {
    showAddForm = false;
    editingEntryId = null;
    formError = '';
  }

  /**
   * Generate fake entries for the selected day
   * Pattern: morning (08:30-09:30 to 12:30-13:30) + afternoon (13:30-14:30 to 18:00-19:00)
   */
  async function handleAutoFillDay() {
    const date = uiStore.selectedDate;

    // Check if day already has entries
    if (dailyRecord.entries.length > 0) {
      if (!confirm('This day already has entries. Replace them?')) {
        return;
      }
      // Delete existing entries for this day
      for (const entry of dailyRecord.entries) {
        await entriesStore.deleteEntry(entry.id);
      }
    }

    // Random helpers
    const randomMinutes = (min: number, max: number) => Math.floor(Math.random() * (max - min + 1)) + min;

    // Morning entry: start between 08:30-09:30, end between 12:30-13:30
    const morningStartHour = 8;
    const morningStartMin = randomMinutes(30, 90); // 08:30 to 09:30
    const morningEndHour = 12;
    const morningEndMin = randomMinutes(30, 90); // 12:30 to 13:30

    // Afternoon entry: start between 13:30-14:30, end between 18:00-19:00
    const afternoonStartHour = 13;
    const afternoonStartMin = randomMinutes(30, 90); // 13:30 to 14:30
    const afternoonEndHour = 18;
    const afternoonEndMin = randomMinutes(0, 60); // 18:00 to 19:00

    // Create ISO strings (using local timezone)
    const createTime = (hour: number, min: number) => {
      const d = new Date(date + 'T12:00:00');
      d.setHours(Math.floor(hour + min / 60), min % 60, 0, 0);
      return d.toISOString();
    };

    try {
      // Create morning entry
      await entriesStore.createEntry(
        createTime(morningStartHour, morningStartMin),
        createTime(morningEndHour, morningEndMin),
        'complete'
      );

      // Create afternoon entry
      await entriesStore.createEntry(
        createTime(afternoonStartHour, afternoonStartMin),
        createTime(afternoonEndHour, afternoonEndMin),
        'complete'
      );
    } catch (e) {
      console.error('Auto-fill failed:', e);
      alert('Failed to auto-fill day: ' + (e instanceof Error ? e.message : 'Unknown error'));
    }
  }

  const dailyRecord = $derived(
    createDailyRecord(uiStore.selectedDate, entriesStore.entries)
  );

  const editingEntry = $derived(
    editingEntryId ? entriesStore.entries.find(e => e.id === editingEntryId) : null
  );

  const daysWithData = $derived(
    getDaysWithData(entriesStore.entries, uiStore.selectedYear, uiStore.selectedMonth)
  );

  const monthTotalMinutes = $derived(
    calculateTotalMinutes(getEntriesForMonth(entriesStore.entries, uiStore.selectedYear, uiStore.selectedMonth))
  );

  // Completed entries for today (used in ClockInButton to show total worked time)
  const completedEntriesToday = $derived(() => {
    const today = getTodayISO();
    return entriesStore.entries.filter(
      e => e.status === 'complete' && getLocalDate(e.startTime) === today
    );
  });

  function handleMonthChange(year: number, month: number) {
    uiStore.setMonth(year, month);
  }

  function handleDayClick(date: string) {
    uiStore.selectDayFromCalendar(date);
  }

  async function handleExport() {
    try {
      const data = await storageService.exportAll();
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `clockinho-export-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (e) {
      console.error('Export failed:', e);
    }
  }

  let fileInput: HTMLInputElement;

  function handleImportClick() {
    fileInput?.click();
  }

  async function handleImport(e: Event) {
    const target = e.target as HTMLInputElement;
    const file = target.files?.[0];
    if (!file) return;

    try {
      const text = await file.text();
      const data = JSON.parse(text);
      const result = await storageService.mergeImport(data);
      await entriesStore.load();
      alert(`Import complete: ${result.daysAffected} days affected (${result.added} entries added, ${result.replaced} entries replaced)`);
    } catch (err) {
      alert(`Import failed: ${err instanceof Error ? err.message : 'Unknown error'}`);
    }
    target.value = '';
  }
</script>

<main class="font-mono bg-gray1 text-gray12 p-4 min-h-full">
  <input
    type="file"
    accept=".json"
    class="hidden"
    bind:this={fileInput}
    onchange={handleImport}
  />

  <Header subtitle="Track your work hours" onSettingsClick={() => showPreferences = true} {storageWarning}>
    {#snippet actions()}
      {#if beeforAvailable}
        {#if uiStore.viewMode === 'day'}
          <Button variant="solid" size="sm" onclick={handleBeeforFillDay}>
            {beeforStatus || 'Fill Day'}
          </Button>
        {:else}
          <Button variant="solid" size="sm" onclick={handleBeeforFillMonth}>
            {beeforStatus || 'Fill Month'}
          </Button>
        {/if}
      {/if}
      <Button variant="ghost" size="sm" onclick={handleImportClick}>
        Import
      </Button>
      <Button variant="ghost" size="sm" onclick={handleExport}>
        Export
      </Button>
    {/snippet}
  </Header>

  {#if showPreferences}
    <div class="mt-4">
      <PreferencesPage onClose={() => showPreferences = false} />
    </div>
  {/if}

  {#if entriesStore.loading}
    <LoadingState message="Loading entries..." />
  {:else if entriesStore.error}
    <ErrorState message={entriesStore.error} onRetry={() => entriesStore.load()} />
  {:else}
    <Card class="mt-4">
      <Clock />
      <div class="mt-4">
        <ClockInButton
          activeEntry={entriesStore.activeEntry}
          completedEntriesToday={completedEntriesToday()}
          dailyTargetMinutes={preferencesStore.preferences.dailyTargetMinutes}
          defaultBreakMinutes={preferencesStore.preferences.defaultBreakMinutes}
          onClockIn={handleClockIn}
          onClockOut={handleClockOut}
        />
      </div>
    </Card>

    <div class="mt-4 flex items-center gap-2">
      <Button
        variant={uiStore.viewMode === 'day' ? 'solid' : 'outline'}
        onclick={() => uiStore.viewMode = 'day'}
      >
        Day
      </Button>
      <Button
        variant={uiStore.viewMode === 'month' ? 'solid' : 'outline'}
        onclick={() => uiStore.viewMode = 'month'}
      >
        Month
      </Button>
    </div>

    {#if uiStore.viewMode === 'month'}
      <div class="mt-4">
        <MonthSelector
          year={uiStore.selectedYear}
          month={uiStore.selectedMonth}
          onMonthChange={handleMonthChange}
        />
      </div>
      <div class="mt-2">
        <MonthCalendar
          year={uiStore.selectedYear}
          month={uiStore.selectedMonth}
          daysWithData={daysWithData}
          totalMinutes={monthTotalMinutes}
          onDayClick={handleDayClick}
        />
      </div>
    {:else}
      <div class="mt-4">
        <DateSelector value={uiStore.selectedDate} onchange={handleDateChange} />
      </div>

      <DayEntries
        entries={dailyRecord.entries}
        totalMinutes={dailyRecord.totalMinutes}
        onEdit={handleEdit}
        onDelete={handleDelete}
      />

      {#if showAddForm || editingEntryId}
        <div class="mt-4">
          {#if formError}
            <p class="text-red9 text-sm mb-2">{formError}</p>
          {/if}
          <EntryForm
            entry={editingEntry}
            onSave={handleSaveEntry}
            onCancel={handleCancelForm}
          />
        </div>
      {:else}
        <div class="mt-4 flex gap-2">
          <Button variant="ghost" onclick={() => showAddForm = true} class="flex-1">
            + Add Entry
          </Button>
          <Button variant="ghost" onclick={handleAutoFillDay} class="flex-1">
            Auto-fill Day
          </Button>
        </div>
      {/if}
    {/if}
  {/if}
</main>

<style>
  main {
    width: 100%;
    min-height: 100vh;
  }
</style>
