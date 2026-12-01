<script lang="ts">
	import { nextSort, sortRows, type Sort } from '@amykapernick/utils';

	type Row = Record<string, string | number>;

	let { caption, columns, rows, sort = $bindable(null) }: {
		caption: string;
		/** The first one names the row */
		columns: { key: string; label: string; numeric?: boolean; sortable?: boolean }[];
		rows: Row[];
		sort?: Sort | null;
	} = $props();

	const sorted = $derived(sortRows(rows, sort));
	const numeric = (column: { numeric?: boolean }) => (column.numeric ? '' : undefined);
	const directionOf = (key: string) => (sort?.key === key ? sort.direction : undefined);
	const arrow = (key: string) => ({ ascending: '▲', descending: '▼', none: '⇅' })[directionOf(key) ?? 'none'];
</script>

<!-- svelte-ignore a11y_no_noninteractive_tabindex (so it can be scrolled by keyboard) -->
<div class="tk-table" role="group" aria-label={caption} tabindex="0">
	<table>
		<caption>{caption}</caption>
		<thead>
			<tr>
				{#each columns as column (column.key)}
					<th scope="col" data-numeric={numeric(column)} aria-sort={column.sortable ? directionOf(column.key) ?? 'none' : undefined}>
						{#if column.sortable}<button type="button" onclick={() => (sort = nextSort(column.key, sort))}>{column.label}<span aria-hidden="true">{arrow(column.key)}</span></button>{:else}{column.label}{/if}
					</th>
				{/each}
			</tr>
		</thead>
		<tbody>
			{#each sorted as row (row)}
				<tr>
					{#each columns as column, index (column.key)}
						{#if index === 0}<th scope="row">{row[column.key]}</th>{:else}<td data-numeric={numeric(column)}>{row[column.key]}</td>{/if}
					{/each}
				</tr>
			{/each}
		</tbody>
	</table>
</div>
