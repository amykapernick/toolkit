<script lang="ts">
	import type { Snippet } from 'svelte';
	import Card from './Card.svelte';

	/** All of it can be pressed, but only the title is the link */
	const { href, title, level = 3, tag = 'div', current = false, children }: {
		href: string;
		title: string;
		level?: 2 | 3 | 4;
		tag?: 'div' | 'li' | 'section' | 'article';
		current?: boolean;
		children?: Snippet;
	} = $props();
</script>

<Card {tag} class="tk-link_card">
	<svelte:element this={`h${level}`}><a {href} aria-current={current ? 'true' : undefined}>{title}</a></svelte:element>
	{@render children?.()}
</Card>
