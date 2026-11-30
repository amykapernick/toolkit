<script lang="ts">
	import { pageNumbers } from '@amykapernick/utils';
	import Button from './Button.svelte';

	const { page, total, onchange }: { page: number; total: number; onchange: (page: number) => void } = $props();
</script>

{#if total > 1}
	<nav class="tk-pagination" aria-label="Pagination">
		<Button variant="secondary" disabled={page <= 1} onclick={() => onchange(page - 1)}>Previous</Button>
		{#each pageNumbers(page, total) as item, index (index)}
			{#if item === null}<span>…</span>
			{:else}<Button variant={item === page ? 'primary' : 'secondary'} aria-label="Page {item}" aria-current={item === page ? 'page' : undefined} onclick={() => onchange(item)}>{item}</Button>{/if}
		{/each}
		<Button variant="secondary" disabled={page >= total} onclick={() => onchange(page + 1)}>Next</Button>
	</nav>
{/if}
