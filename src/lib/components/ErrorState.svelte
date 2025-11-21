<script lang="ts">
  import { Button, Icon } from './primitives';

  interface Props {
    message: string;
    onRetry?: () => void;
  }

  let { message, onRetry }: Props = $props();
</script>

<div class="flex flex-col items-center justify-center py-8 text-danger11">
  <Icon name="i-mdi-alert-circle-outline" class="text-4xl mb-3" />
  <p class="text-sm mb-4">{message}</p>
  {#if onRetry}
    <Button variant="outline" color="danger" size="sm" onclick={onRetry}>
      <Icon name="i-mdi-refresh" class="mr-1" />
      Retry
    </Button>
  {/if}
</div>
