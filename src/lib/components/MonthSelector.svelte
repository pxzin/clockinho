<script lang="ts">
  import { Button } from './primitives';

  interface Props {
    year: number;
    month: number; // 0-indexed
    onMonthChange: (year: number, month: number) => void;
  }

  let { year, month, onMonthChange }: Props = $props();

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  function prevMonth() {
    if (month === 0) {
      onMonthChange(year - 1, 11);
    } else {
      onMonthChange(year, month - 1);
    }
  }

  function nextMonth() {
    if (month === 11) {
      onMonthChange(year + 1, 0);
    } else {
      onMonthChange(year, month + 1);
    }
  }

  function goToToday() {
    const today = new Date();
    onMonthChange(today.getFullYear(), today.getMonth());
  }
</script>

<div class="flex items-center justify-between gap-2">
  <Button variant="ghost" onclick={prevMonth}>←</Button>
  <button
    type="button"
    class="flex-1 text-center font-semibold text-gray12 hover:text-blue9 transition-colors"
    onclick={goToToday}
  >
    {monthNames[month]} {year}
  </button>
  <Button variant="ghost" onclick={nextMonth}>→</Button>
</div>
