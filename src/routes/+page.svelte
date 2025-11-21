<script lang="ts">
  import {
    Header,
    Clock,
    ClockInButton,
    DateSelector,
    DayEntries,
    Card,
    Button,
    Icon,
    LoadingState,
    ErrorState,
    EntryForm,
    PreferencesPage
  } from '$lib/components';
  import { entriesStore } from '$lib/stores/entries.svelte';
  import { uiStore } from '$lib/stores/ui.svelte';
  import { preferencesStore } from '$lib/stores/preferences.svelte';
  import { createDailyRecord } from '$lib/services/timeCalculations';
  import { storageService } from '$lib/services/storage';
  import { OverlapError } from '$lib/types';
  import { untrack } from 'svelte';

  let showAddForm = $state(false);
  let editingEntryId = $state<string | null>(null);
  let formError = $state('');
  let showPreferences = $state(false);

  $effect(() => {
    untrack(() => {
      entriesStore.load();
      preferencesStore.load();
    });
  });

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

  const dailyRecord = $derived(
    createDailyRecord(uiStore.selectedDate, entriesStore.entries)
  );

  const editingEntry = $derived(
    editingEntryId ? entriesStore.entries.find(e => e.id === editingEntryId) : null
  );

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
</script>

<main class="font-mono bg-gray1 text-gray12 p-4 min-h-full">
  <Header subtitle="Track your work hours" onSettingsClick={() => showPreferences = true}>
    {#snippet actions()}
      <Button variant="ghost" size="sm" onclick={handleExport}>
        <Icon name="download" /> Export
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
          onClockIn={handleClockIn}
          onClockOut={handleClockOut}
        />
      </div>
    </Card>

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
      <div class="mt-4">
        <Button variant="ghost" onclick={() => showAddForm = true} class="w-full">
          + Add Entry
        </Button>
      </div>
    {/if}
  {/if}
</main>

<style>
  main {
    width: 100%;
    min-height: 100vh;
  }
</style>
