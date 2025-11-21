<script lang="ts">
  let currentTime = $state(new Date());

  $effect(() => {
    const interval = setInterval(() => {
      currentTime = new Date();
    }, 1000);

    return () => clearInterval(interval);
  });

  const formattedTime = $derived(
    currentTime.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false
    })
  );
</script>

<div class="text-4xl font-bold text-center text-gray12 tabular-nums">
  {formattedTime}
</div>
