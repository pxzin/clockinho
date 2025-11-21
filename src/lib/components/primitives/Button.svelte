<script lang="ts">
  import type { Snippet } from 'svelte';

  interface Props {
    variant?: 'solid' | 'outline' | 'ghost';
    color?: 'primary' | 'gray' | 'danger';
    size?: 'sm' | 'md' | 'lg' | 'full';
    type?: 'button' | 'submit' | 'reset';
    disabled?: boolean;
    onclick?: () => void;
    class?: string;
    children: Snippet;
  }

  let {
    variant = 'solid',
    color = 'primary',
    size = 'md',
    type = 'button',
    disabled = false,
    onclick,
    class: className = '',
    children
  }: Props = $props();

  const baseClasses = 'inline-flex items-center justify-center font-medium rounded-md transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed';

  const sizeClasses = {
    sm: 'px-2 py-1 text-sm',
    md: 'px-4 py-2',
    lg: 'px-6 py-3 text-lg',
    full: 'px-4 py-2 w-full'
  };

  const variantClasses = {
    solid: {
      primary: 'bg-primary9 text-white hover:bg-primary10 focus-visible:ring-primary7',
      gray: 'bg-gray9 text-white hover:bg-gray10 focus-visible:ring-gray7',
      danger: 'bg-danger9 text-white hover:bg-danger10 focus-visible:ring-danger7'
    },
    outline: {
      primary: 'border border-primary7 text-primary11 hover:bg-primary3 focus-visible:ring-primary7',
      gray: 'border border-gray7 text-gray11 hover:bg-gray3 focus-visible:ring-gray7',
      danger: 'border border-danger7 text-danger11 hover:bg-danger3 focus-visible:ring-danger7'
    },
    ghost: {
      primary: 'text-primary11 hover:bg-primary3 focus-visible:ring-primary7',
      gray: 'text-gray11 hover:bg-gray3 focus-visible:ring-gray7',
      danger: 'text-danger11 hover:bg-danger3 focus-visible:ring-danger7'
    }
  };

  const classes = $derived(
    `${baseClasses} ${sizeClasses[size]} ${variantClasses[variant][color]} ${className}`
  );
</script>

<button {type} class={classes} {disabled} onclick={onclick}>
  {@render children()}
</button>
