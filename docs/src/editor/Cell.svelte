<script>
	// One token in one flavour and theme: its colour and worst contrast. Pressing it opens the picker
	import { levelOf, pairsFor } from './logic.js';
	import { editor } from './state.svelte.js';

	const { column, token } = $props();
	const value = $derived(column.tokens[token]);
	const worst = $derived(pairsFor(column, token)[0]);
	const changed = $derived(editor.value([column.name, 'overrides', column.theme, token]));
</script>

{#if value}
	<button type="button" class="editor_cell" onclick={() => (editor.picking = { token, name: column.name, theme: column.theme })}>
		<span class="editor_swatch" style:background={value}></span>
		{changed || value}
		{#if worst}<small>{worst.ratio.toFixed(1)} {levelOf(worst.ratio)}</small>{/if}
	</button>
{:else}None
{/if}
