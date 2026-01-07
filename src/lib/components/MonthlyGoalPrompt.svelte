<script lang="ts">
  import { Button } from './primitives';

  interface Props {
    /** Mês no formato "YYYY-MM" */
    monthKey: string;
    /** Nome do mês para exibição (e.g., "Janeiro 2026") */
    monthLabel: string;
    /** Valor sugerido baseado em dias úteis × horas/dia */
    suggestedHours: number;
    /** Número de dias úteis no mês */
    workdays: number;
    /** Horas diárias configuradas */
    dailyHours: number;
    /** Callback quando meta é definida */
    onSave: (targetHours: number) => void;
    /** Callback quando usuário pula */
    onSkip: () => void;
    /** Callback quando modal é fechado (X ou clique fora) */
    onClose: () => void;
  }

  let {
    monthLabel,
    suggestedHours,
    workdays,
    dailyHours,
    onSave,
    onSkip,
    onClose
  }: Props = $props();

  let targetHours = $state(suggestedHours);
  let error = $state<string | null>(null);

  // Sync suggested hours when props change
  $effect(() => {
    targetHours = suggestedHours;
  });

  function handleSave() {
    if (targetHours < 0) {
      error = 'O valor deve ser maior ou igual a zero';
      return;
    }
    error = null;
    onSave(targetHours);
  }

  function handleInputChange(e: Event) {
    const target = e.target as HTMLInputElement;
    targetHours = Math.max(0, parseInt(target.value) || 0);
    error = null;
  }

  function handleBackdropClick(e: MouseEvent) {
    if (e.target === e.currentTarget) {
      onClose();
    }
  }

  function handleKeydown(e: KeyboardEvent) {
    if (e.key === 'Escape') {
      onClose();
    }
  }
</script>

<svelte:window onkeydown={handleKeydown} />

<!-- svelte-ignore a11y_click_events_have_key_events a11y_no_static_element_interactions -->
<div
  class="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
  onclick={handleBackdropClick}
>
  <div class="bg-gray2 border border-gray6 rounded-lg shadow-xl max-w-md w-full mx-4 p-6">
    <div class="flex justify-between items-start mb-4">
      <h2 class="text-lg font-semibold text-gray12">
        Definir meta para {monthLabel}
      </h2>
      <button
        type="button"
        onclick={onClose}
        class="text-gray11 hover:text-gray12 transition-colors p-1 -mr-1 -mt-1"
        aria-label="Fechar"
      >
        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>
    </div>

    <p class="text-sm text-gray11 mb-4">
      Quantas horas você planeja trabalhar neste mês?
    </p>

    <div class="mb-4">
      <label for="target-hours" class="block text-sm font-medium text-gray12 mb-1">
        Horas
      </label>
      <input
        id="target-hours"
        type="number"
        min="0"
        value={targetHours}
        onchange={handleInputChange}
        class="w-full px-3 py-2 text-lg bg-gray3 border border-gray6 rounded text-gray12 tabular-nums focus:border-blue9 focus:ring-1 focus:ring-blue9 outline-none"
      />
      {#if error}
        <p class="text-xs text-red11 mt-1">{error}</p>
      {/if}
      <p class="text-xs text-gray11 mt-1">
        ({workdays} dias úteis × {dailyHours}h sugerido)
      </p>
    </div>

    <div class="flex justify-end gap-3">
      <Button variant="ghost" onclick={onSkip}>
        Pular este mês
      </Button>
      <Button variant="solid" onclick={handleSave}>
        Salvar
      </Button>
    </div>
  </div>
</div>
