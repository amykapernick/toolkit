<script>
	import { Button, Field, Modal } from '@amykapernick/svelte';
	import { THEMES, contrast, contrastPairs, inherit, nearest, resolveFlavour, resolveValue } from '@amykapernick/tokens';
	import { levelOf, pairsFor } from './logic.js';
	import { editor } from './state.svelte.js';

	let value = $state('');
	let other = $state('#ffffff');
	let amount = $state(50);

	const picking = $derived(editor.picking);
	const palette = $derived(picking ? inherit(picking.name, editor.flavours).palette : {});
	const tokens = $derived(picking ? resolveFlavour(picking.name, editor.flavours)[picking.theme] : {});
	const path = $derived(picking ? [picking.name, 'overrides', picking.theme, picking.token] : []);

	const resolve = (text) => {
		try { return resolveValue(text.trim(), palette); }
		catch { return null; }
	};
	const colour = $derived(resolve(value));
	const close = $derived(colour ? nearest(colour, palette).slice(0, 4) : []);
	const mixable = $derived(!value.startsWith('mix(') && colour);
	/** How readable it would be against everything it's used with */
	const readings = $derived(colour && picking
		? pairsFor({ pairs: contrastPairs(tokens) }, picking.token).map(({ text, ground }) => {
			const against = text === picking.token ? ground : text;
			return { against, ratio: contrast(colour, tokens[against]) };
		})
		: []);

	$effect(() => {
		if (editor.picking) value = editor.value(path) || tokens[editor.picking.token];
	});

	const shut = () => (editor.picking = null);
	const apply = (themes) => {
		if (editor.editAll(themes.map((theme) => [[picking.name, 'overrides', theme, picking.token], value.trim()]))) shut();
	};
	const reset = () => {
		editor.edit(path, '');
		shut();
	};
	const pickFromScreen = async () => {
		try { value = (await new window.EyeDropper().open()).sRGBHex; }
		catch { /* Cancelled */ }
	};
</script>

<Modal title={picking ? `${picking.token}, ${picking.name} ${picking.theme}` : 'Choose a colour'} bind:open={() => Boolean(picking), (open) => { if (!open) shut(); }}>
	<Field label="Value" help="A hex colour, a palette shade like navy/light, or a mix like mix(navy/base, #ffffff, 40%)" error={colour ? null : 'That isn’t a colour'}>
		{#snippet children(control)}<input {...control} bind:value />{/snippet}
	</Field>
	{#if colour}<p><span class="editor_swatch" style:background={colour}></span> {colour}</p>{/if}
	{#if typeof window !== 'undefined' && 'EyeDropper' in window}<Button variant="secondary" onclick={pickFromScreen}>Pick from the screen</Button>{/if}

	{#if readings.length}
		<h3>Contrast</h3>
		<ul>{#each readings as { against, ratio } (against)}<li>{ratio.toFixed(1)} with {against}, {levelOf(ratio)}</li>{/each}</ul>
	{/if}

	<h3>Nearest in the palette</h3>
	<ul class="editor_chips">
		{#each close as { hue, shade, value: hex, distance } (hue + shade)}
			<li><button type="button" class="editor_cell" onclick={() => (value = `${hue}/${shade}`)}><span class="editor_swatch" style:background={hex}></span>{hue}/{shade}{distance < 0.02 ? ', almost the same' : ''}</button></li>
		{/each}
	</ul>

	<details>
		<summary>Whole palette</summary>
		<ul class="editor_chips">
			{#each Object.entries(palette).flatMap(([hue, shades]) => Object.entries(shades).map(([shade, hex]) => ({ name: `${hue}/${shade}`, hex }))) as { name, hex } (name)}
				<li><button type="button" class="editor_cell" onclick={() => (value = name)}><span class="editor_swatch" style:background={hex}></span>{name}</button></li>
			{/each}
		</ul>
	</details>

	<details>
		<summary>Mix with another colour</summary>
		<Field label="Other colour">{#snippet children(control)}<input {...control} bind:value={other} />{/snippet}</Field>
		<Field label="How much of it, {amount}%">{#snippet children(control)}<input {...control} type="range" min="0" max="100" bind:value={amount} />{/snippet}</Field>
		<Button variant="secondary" disabled={!mixable || !resolve(other)} onclick={() => (value = `mix(${value.trim()}, ${other.trim()}, ${amount}%)`)}>Mix</Button>
	</details>

	{#snippet actions()}
		<Button variant="secondary" disabled={!editor.value(path)} onclick={reset}>Reset</Button>
		<Button variant="secondary" disabled={!colour} onclick={() => apply(THEMES)}>Apply to both themes</Button>
		<Button disabled={!colour} onclick={() => apply([picking.theme])}>Apply</Button>
	{/snippet}
</Modal>
