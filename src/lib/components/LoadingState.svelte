<script lang="ts">
  interface Props {
    message?: string;
  }

  let { message = 'Loading...' }: Props = $props();
</script>

<div class="flex flex-col items-center justify-center py-8 text-gray9">
  <div class="i-mdi-loading animate-spin text-3xl mb-3"></div>
  <p class="text-sm">{message}</p>
</div>
