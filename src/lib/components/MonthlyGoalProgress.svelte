<script lang="ts">
  import type { MonthlyGoalProgress } from '$lib/types';
  import { Button } from './primitives';

  interface Props {
    /** Dados de progresso calculados */
    progress: MonthlyGoalProgress;
    /** Callback para editar meta */
    onEdit: () => void;
    /** Callback para definir meta (quando não existe) */
    onSetGoal: () => void;
    /** Se deve exibir botão de edição */
    showEditButton?: boolean;
  }

  let { progress, onEdit, onSetGoal, showEditButton = true }: Props = $props();

  // Status colors
  const statusColors = {
    no_goal: 'bg-gray6',
    pending: 'bg-blue9',
    achieved: 'bg-green9',
    exceeded: 'bg-green9'
  };

  // Format hours for display
  function formatHours(hours: number): string {
    return hours.toFixed(1).replace(/\.0$/, '');
  }

  // Get difference text
  function getDifferenceText(diff: number, status: MonthlyGoalProgress['status']): string {
    if (status === 'no_goal') return '';
    if (status === 'achieved') return 'Meta atingida';
    if (status === 'exceeded') return `+${formatHours(diff)}h extra`;
    return `Faltam ${formatHours(Math.abs(diff))}h`;
  }
</script>

{#if progress.status === 'no_goal'}
  <!-- No goal state -->
  <div class="p-4 bg-gray2 border border-gray6 rounded-lg">
    <div class="flex justify-between items-center mb-2">
      <h3 class="text-sm font-medium text-gray11">Total do mês</h3>
    </div>
    <p class="text-2xl font-bold text-gray12 tabular-nums">
      {formatHours(progress.workedHours)}h trabalhadas
    </p>
    <div class="mt-3">
      <Button variant="outline" size="sm" onclick={onSetGoal}>
        Definir meta
      </Button>
    </div>
  </div>
{:else}
  <!-- With goal state -->
  <div class="p-4 bg-gray2 border border-gray6 rounded-lg">
    <div class="flex justify-between items-center mb-2">
      <h3 class="text-sm font-medium text-gray11">Meta do mês</h3>
      {#if showEditButton}
        <button
          type="button"
          onclick={onEdit}
          class="text-gray11 hover:text-gray12 transition-colors p-1"
          aria-label="Editar meta"
        >
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
          </svg>
        </button>
      {/if}
    </div>

    <!-- Progress bar -->
    <div class="relative h-4 bg-gray4 rounded-full overflow-hidden mb-2">
      <div
        class="absolute inset-y-0 left-0 rounded-full transition-all duration-300 {statusColors[progress.status]}"
        style="width: {Math.min(progress.percentComplete, 100)}%"
      ></div>
      {#if progress.percentComplete > 100}
        <!-- Overflow indicator -->
        <div
          class="absolute inset-y-0 right-0 bg-green11 opacity-30"
          style="width: {Math.min(progress.percentComplete - 100, 100)}%"
        ></div>
      {/if}
    </div>

    <!-- Stats -->
    <div class="flex items-baseline justify-between">
      <div class="flex items-baseline gap-1">
        <span class="text-xl font-bold text-gray12 tabular-nums">
          {formatHours(progress.workedHours)}h
        </span>
        <span class="text-sm text-gray11">
          / {progress.goal?.targetHours}h
        </span>
      </div>
      <span class="text-sm font-medium tabular-nums {progress.status === 'pending' ? 'text-blue11' : 'text-green11'}">
        {progress.percentComplete}%
      </span>
    </div>

    <!-- Difference text -->
    <p class="text-sm mt-1 {progress.status === 'pending' ? 'text-blue11' : 'text-green11'}">
      {getDifferenceText(progress.differenceHours, progress.status)}
      {#if progress.status === 'exceeded' || progress.status === 'achieved'}
        <span class="ml-1">&#10003;</span>
      {/if}
    </p>
  </div>
{/if}
