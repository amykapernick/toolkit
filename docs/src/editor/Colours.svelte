<script>
	import Cell from './Cell.svelte';
	import { levelOf, matches } from './logic.js';
	import { editor } from './state.svelte.js';

	let search = $state('');
	let onlyProblems = $state(false);
	const troubled = $derived(new Set(editor.problems.flatMap(({ text, ground }) => [text, ground])));
	const tokens = $derived([...new Set(editor.columns.flatMap((column) => Object.keys(column.tokens)))]
		.filter((token) => matches(token, search) && (!onlyProblems || troubled.has(token))));
</script>

<div class="docs_main">
	<h2>All colours</h2>
	{#if editor.problems.length}
		<details open>
			<summary>{editor.problems.length} below AAA</summary>
			<ul>
				{#each editor.problems as { name, theme, text, ground, ratio } (name + theme + text + ground)}
					<li><button type="button" class="editor_cell" onclick={() => (editor.picking = { token: text, name, theme })}>{name} {theme}: {text} on {ground}, {ratio.toFixed(1)} {levelOf(ratio)}</button></li>
				{/each}
			</ul>
		</details>
	{/if}
	<div class="docs_row">
		<label>Filter <input type="search" bind:value={search} /></label>
		<label><input type="checkbox" bind:checked={onlyProblems} /> Only below AAA</label>
		<output>{tokens.length} colours</output>
	</div>
	<div class="tk-table">
		<table>
			<thead><tr><th scope="col">Token</th>{#each editor.columns as { name, theme, flavour } (name + theme)}<th scope="col">{flavour.label} {theme}</th>{/each}</tr></thead>
			<tbody>
				{#each tokens as token (token)}
					<tr><th scope="row">{token}</th>{#each editor.columns as column (column.name + column.theme)}<td><Cell {column} {token} /></td>{/each}</tr>
				{/each}
			</tbody>
		</table>
	</div>
</div>
