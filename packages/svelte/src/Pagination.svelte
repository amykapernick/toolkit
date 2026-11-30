<script lang="ts">
	import { pageNumbers } from '@amykapernick/utils';
	import Button from './Button.svelte';

	/** Give each a different label if a page has more than one */
	const { label = 'Pagination', page, total, onchange }: { label?: string; page: number; total: number; onchange: (page: number) => void } = $props();
</script>

{#if total > 1}
	<nav class="tk-pagination" aria-label={label}>
		<ol>
			<li><Button variant="secondary" disabled={page <= 1} onclick={() => onchange(page - 1)}>Previous</Button></li>
			{#each pageNumbers(page, total) as item, index (index)}
				<li>
					{#if item === null}…
					{:else}<Button variant={item === page ? 'primary' : 'secondary'} aria-current={item === page ? 'page' : undefined} onclick={() => onchange(item)}><span class="sr-only">Page </span>{item}</Button>{/if}
				</li>
			{/each}
			<li><Button variant="secondary" disabled={page >= total} onclick={() => onchange(page + 1)}>Next</Button></li>
		</ol>
	</nav>
{/if}
