<script>
	import { Field } from '@amykapernick/svelte';
	import { hues, nearest } from '@amykapernick/tokens';
	import { usesOf } from './logic.js';
	import { editor } from './state.svelte.js';

	let find = $state('');
	let added = $state('');
	const found = $derived(/^#[0-9a-f]{6}$/i.test(find) ? nearest(find, editor.palette).slice(0, 5) : []);
	const canAdd = $derived(/^[a-z][a-z0-9_]*$/.test(added) && !editor.palette[added]);
	const own = (hue, shade) => editor.value([editor.target, 'palette', hue, shade]);

	const add = (event) => {
		event.preventDefault();
		if (editor.edit([editor.target, 'palette', added], { base: '#808080', light: '#595959', dark: '#b3b3b3' })) added = '';
	};
</script>

<div class="docs_main">
	<h2>Palette: {editor.flavours[editor.target].label}</h2>
	<Field label="Find a colour" help="A hex colour">{#snippet children(control)}<input {...control} bind:value={find} />{/snippet}</Field>
	{#if found.length}
		<ol class="editor_chips">
			{#each found as { hue, shade, value, distance } (hue + shade)}<li><span class="editor_swatch" style:background={value}></span> {hue}/{shade} {value}{distance < 0.02 ? ', almost the same' : `, ${distance.toFixed(2)} away`}</li>{/each}
		</ol>
	{/if}

	{#each Object.entries(editor.palette) as [hue, shades] (hue)}
		{@const uses = usesOf(editor.flavours, hue)}
		<fieldset class="editor_family">
			<legend>{hue}: {uses.length ? `used by ${uses.join(', ')}` : 'not used for a job'}</legend>
			{#each Object.entries(shades) as [shade, value] (shade)}
				<label>
					{shade} {value}{own(hue, shade) ? '' : ' (inherited)'}
					<input type="color" {value} onchange={(event) => editor.edit([editor.target, 'palette', hue, shade], event.currentTarget.value)} />
				</label>
			{/each}
			{#if hues[hue] && editor.value([editor.target, 'palette', hue])}<button type="button" class="tk-button" data-variant="secondary" onclick={() => editor.edit([editor.target, 'palette', hue], '')}>Reset {hue}</button>{/if}
		</fieldset>
	{/each}

	<form onsubmit={add}>
		<Field label="New colour" help="Lowercase letters, numbers and underscores">{#snippet children(control)}<input {...control} bind:value={added} />{/snippet}</Field>
		<button class="tk-button" disabled={!canAdd}>Add colour</button>
	</form>
</div>
