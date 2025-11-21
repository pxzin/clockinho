<script lang="ts">
  import { Icon } from './primitives';

  interface Props {
    message: string;
    icon?: string;
  }

  let { message, icon = 'i-mdi-inbox-outline' }: Props = $props();
</script>

<div class="flex flex-col items-center justify-center py-8 text-gray9">
  <Icon name={icon} class="text-4xl mb-3" />
  <p class="text-sm">{message}</p>
</div>
