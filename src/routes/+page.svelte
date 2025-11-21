<script lang="ts">
  import {
    Header,
    Clock,
    ClockInButton,
    DateSelector,
    DayEntries,
    Card,
    LoadingState,
    ErrorState
  } from '$lib/components';
  import { entriesStore } from '$lib/stores/entries.svelte';
  import { uiStore } from '$lib/stores/ui.svelte';
  import { createDailyRecord } from '$lib/services/timeCalculations';
  import { untrack } from 'svelte';

  $effect(() => {
    untrack(() => entriesStore.load());
  });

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
    uiStore.openEditForm(id);
    // TODO: Implement edit modal in Phase 6
    console.log('Edit entry:', id);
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

  const dailyRecord = $derived(
    createDailyRecord(uiStore.selectedDate, entriesStore.entries)
  );
</script>

<main class="font-mono bg-gray1 text-gray12 p-4 min-h-full">
  <Header subtitle="Track your work hours" />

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
      date={uiStore.selectedDate}
      entries={dailyRecord.entries}
      totalMinutes={dailyRecord.totalMinutes}
      onEdit={handleEdit}
      onDelete={handleDelete}
    />
  {/if}
</main>

<style>
  main {
    width: 100%;
    min-height: 100vh;
  }
</style>
