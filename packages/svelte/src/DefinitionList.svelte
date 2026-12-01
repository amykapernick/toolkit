<script lang="ts">
	const { items, variant = 'plain' }: { items: { term: string; value: string | number }[]; variant?: 'plain' | 'stats' } = $props();
</script>

<dl class="tk-list" data-variant={variant}>
	{#each items as { term, value } (term)}<div><dt>{term}</dt><dd>{value}</dd></div>{/each}
</dl>
