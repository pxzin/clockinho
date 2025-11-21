<script lang="ts">
  interface Props {
    name: string;
    class?: string;
  }

  let { name, class: className = '' }: Props = $props();
</script>

<span class="{name} {className}" aria-hidden="true"></span>
