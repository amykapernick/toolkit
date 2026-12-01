<script lang="ts">
	// The links are a popover behind a Menu button when there isn't room for them, with no JavaScript
	import type { Snippet } from 'svelte';
	import Button from './Button.svelte';

	const { name, href = '/', label = 'Main', links, current, children }: {
		name: string;
		href?: string;
		label?: string;
		links: { href: string; label: string }[];
		/** The current page's href */
		current?: string;
		children?: Snippet;
	} = $props();

	const id = $props.id();
</script>

<header class="tk-site_header">
	<a class="tk-site_header_name" {href}>{name}</a>
	<Button variant="secondary" popovertarget={id}>Menu</Button>
	<nav {id} popover="auto" aria-label={label}>
		<ul>{#each links as link (link.href)}<li><a href={link.href} aria-current={link.href === current ? 'page' : undefined}>{link.label}</a></li>{/each}</ul>
	</nav>
	{@render children?.()}
</header>
