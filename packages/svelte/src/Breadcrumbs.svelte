<script lang="ts">
	/** The last one is the current page */
	const { label = 'Breadcrumbs', items }: { label?: string; items: { href: string; label: string }[] } = $props();
</script>

<nav class="tk-breadcrumbs" aria-label={label}>
	<ol>
		{#each items as item, index (item.href)}<li><a href={item.href} aria-current={index === items.length - 1 ? 'page' : undefined}>{item.label}</a></li>{/each}
	</ol>
</nav>
