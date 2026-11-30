<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { HTMLAttributes } from 'svelte/elements';

	const { tag = 'div', variant = 'raised', children, class: className, ...rest }: {
		tag?: 'div' | 'li' | 'section' | 'article';
		variant?: 'raised' | 'plain' | 'primary';
		children: Snippet;
	} & HTMLAttributes<HTMLElement> = $props();
</script>

<svelte:element this={tag} {...rest} class={['tk-card', className]} data-variant={variant}>{@render children()}</svelte:element>
