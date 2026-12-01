<script lang="ts">
	// Nested lists that open and close, with each item in the normal tab order
	import Self from './Tree.svelte';

	type Item = { label: string; href?: string; open?: boolean; children?: Item[] };

	const { items }: { items: Item[] } = $props();
</script>

<ul class="tk-tree">
	{#each items as item (item.label)}
		<li>
			{#if item.children}<details open={item.open}><summary>{item.label}</summary><Self items={item.children} /></details>
			{:else if item.href !== undefined}<a href={item.href}>{item.label}</a>
			{:else}<span>{item.label}</span>
			{/if}
		</li>
	{/each}
</ul>
