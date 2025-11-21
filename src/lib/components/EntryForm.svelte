<script lang="ts">
  import type { TimeEntry } from '$lib/types';
  import { Button, Input, Card } from './primitives';

  interface Props {
    entry?: TimeEntry | null;
    onSave: (startTime: string, endTime: string | null) => void;
    onCancel: () => void;
  }

  let { entry = null, onSave, onCancel }: Props = $props();

  // Parse entry times or use current time
  function getDefaultDate(): string {
    return new Date().toISOString().slice(0, 10);
  }

  function getDefaultTime(): string {
    return new Date().toTimeString().slice(0, 5);
  }

  // Convert ISO string to local date/time for form inputs
  function isoToLocalDate(isoString: string): string {
    const date = new Date(isoString);
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  function isoToLocalTime(isoString: string): string {
    const date = new Date(isoString);
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    return `${hours}:${minutes}`;
  }

  let date = $state(entry ? isoToLocalDate(entry.startTime) : getDefaultDate());
  let startTime = $state(entry ? isoToLocalTime(entry.startTime) : getDefaultTime());
  let endTime = $state(entry?.endTime ? isoToLocalTime(entry.endTime) : '');
  let error = $state('');

  function handleSubmit(e: Event) {
    e.preventDefault();
    error = '';

    if (!startTime) {
      error = 'Start time is required';
      return;
    }

    // Create dates in local timezone
    const startDate = new Date(`${date}T${startTime}:00`);
    const endDate = endTime ? new Date(`${date}T${endTime}:00`) : null;

    // Validate end is after start
    if (endDate && endDate <= startDate) {
      error = 'End time must be after start time';
      return;
    }

    onSave(startDate.toISOString(), endDate?.toISOString() ?? null);
  }
</script>

<Card class="p-4">
  <form onsubmit={handleSubmit} class="flex flex-col gap-3">
    <h3 class="text-lg font-semibold text-gray12">
      {entry ? 'Edit Entry' : 'Add Entry'}
    </h3>

    <div>
      <label for="entry-date" class="block text-sm text-gray11 mb-1">Date</label>
      <Input id="entry-date" type="date" bind:value={date} required />
    </div>

    <div class="flex gap-2">
      <div class="flex-1">
        <label for="entry-start" class="block text-sm text-gray11 mb-1">Start</label>
        <Input id="entry-start" type="time" bind:value={startTime} required />
      </div>
      <div class="flex-1">
        <label for="entry-end" class="block text-sm text-gray11 mb-1">End</label>
        <Input id="entry-end" type="time" bind:value={endTime} />
      </div>
    </div>

    {#if error}
      <p class="text-red9 text-sm">{error}</p>
    {/if}

    <div class="flex gap-2 mt-2">
      <Button type="button" variant="ghost" onclick={onCancel}>Cancel</Button>
      <Button type="submit">Save</Button>
    </div>
  </form>
</Card>
