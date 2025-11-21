<script lang="ts">
  import type { TimeEntry } from '$lib/types';
  import { Card, Button, Icon } from './primitives';
  import EmptyState from './EmptyState.svelte';
  import { formatDuration, calculateDuration } from '$lib/services/timeCalculations';

  interface Props {
    date: string;
    entries: TimeEntry[];
    totalMinutes: number;
    onEdit: (id: string) => void;
    onDelete: (id: string) => void;
  }

  let { date, entries, totalMinutes, onEdit, onDelete }: Props = $props();

  function formatTimeRange(entry: TimeEntry): string {
    const start = new Date(entry.startTime).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false
    });
    if (!entry.endTime) {
      return `${start} - now`;
    }
    const end = new Date(entry.endTime).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false
    });
    return `${start} - ${end}`;
  }

  function getStatusColor(status: TimeEntry['status']): string {
    switch (status) {
      case 'active':
        return 'text-success11';
      case 'incomplete':
        return 'text-danger11';
      default:
        return 'text-gray11';
    }
  }

  function getStatusIcon(status: TimeEntry['status']): string {
    switch (status) {
      case 'active':
        return 'i-mdi-play-circle';
      case 'incomplete':
        return 'i-mdi-alert-circle';
      default:
        return 'i-mdi-check-circle';
    }
  }

  const formattedTotal = $derived(formatDuration(totalMinutes));
</script>

<Card class="mt-4">
  <div class="flex items-center justify-between mb-3">
    <h3 class="font-medium text-gray12">Time Entries</h3>
    <span class="text-sm text-gray11">Total: {formattedTotal}</span>
  </div>

  {#if entries.length === 0}
    <EmptyState message="No entries for this day" icon="i-mdi-clock-outline" />
  {:else}
    <ul class="divide-y divide-gray6">
      {#each entries as entry (entry.id)}
        <li class="py-3 flex items-center justify-between">
          <div class="flex items-center gap-2">
            <Icon
              name={getStatusIcon(entry.status)}
              class={`text-lg ${getStatusColor(entry.status)}`}
            />
            <div>
              <p class="font-medium text-gray12 tabular-nums">
                {formatTimeRange(entry)}
              </p>
              <p class="text-sm text-gray11">
                {formatDuration(calculateDuration(entry))}
                {#if entry.status === 'incomplete'}
                  <span class="text-danger11 ml-1">(incomplete)</span>
                {/if}
              </p>
            </div>
          </div>
          <div class="flex gap-1">
            <Button
              variant="ghost"
              color="gray"
              size="sm"
              onclick={() => onEdit(entry.id)}
            >
              <Icon name="i-mdi-pencil" />
            </Button>
            <Button
              variant="ghost"
              color="danger"
              size="sm"
              onclick={() => onDelete(entry.id)}
            >
              <Icon name="i-mdi-delete" />
            </Button>
          </div>
        </li>
      {/each}
    </ul>
  {/if}
</Card>
