<script lang="ts">
	import type { Snippet } from 'svelte';

	const { label = 'Footer', links = [], children }: { label?: string; links?: { href: string; label: string }[]; children?: Snippet } = $props();
</script>

<footer class="tk-site_footer">
	{#if links.length}<nav aria-label={label}><ul>{#each links as link (link.href)}<li><a href={link.href}>{link.label}</a></li>{/each}</ul></nav>{/if}
	{@render children?.()}
</footer>
