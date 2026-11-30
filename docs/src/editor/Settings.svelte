<script>
	import { BASE, ROLES, SHAPES, THEMES, inherit } from '@amykapernick/tokens';
	import { Field } from '@amykapernick/svelte';
	import { editor } from './state.svelte.js';

	const FONTS = ['main', 'heading', 'display', 'code'];
	let added = $state('');
	const name = $derived(editor.target);
	const isBase = $derived(name === BASE);
	const parent = $derived(inherit(isBase ? BASE : editor.flavours[name].extends ?? BASE, editor.flavours));
	const hues = $derived(['neutral', ...Object.keys(editor.palette)]);
	const canAdd = $derived(/^[a-z][a-z0-9_]*$/.test(added) && !editor.flavours[added]);
	const save = (path) => (event) => editor.edit([name, ...path], event.currentTarget.value.trim());

	const add = (event) => {
		event.preventDefault();
		if (!editor.edit([added], { label: added[0].toUpperCase() + added.slice(1) })) return;
		editor.name = added;
		added = '';
	};
</script>

{#snippet text(label, path, inherited)}
	<Field {label}>{#snippet children(control)}<input {...control} value={editor.value([name, ...path])} placeholder={inherited} onchange={save(path)} />{/snippet}</Field>
{/snippet}

{#snippet choice(label, path, options, inherited)}
	<Field {label}>
		{#snippet children(control)}
			<select {...control} value={editor.value([name, ...path])} onchange={save(path)}>
				<option value="">{inherited} (inherited)</option>
				{#each options as option (option)}<option>{option}</option>{/each}
			</select>
		{/snippet}
	</Field>
{/snippet}

<div class="docs_main">
	<h2>Settings: {editor.flavours[name].label}</h2>
	<p>Blank fields come from {isBase ? 'the base' : parent.label}.</p>

	{#key name}
		<fieldset class="editor_family">
			<legend>Flavour</legend>
			{@render text('Label', ['label'], '')}
			{#if !isBase}{@render choice('Parent', ['extends'], Object.keys(editor.flavours).filter((other) => other !== name && other !== BASE), BASE)}{/if}
			<Field label="Accents" help="Colours it can be switched to, separated by spaces">
				{#snippet children(control)}
					<input {...control} value={(editor.value([name, 'accents']) || []).join(' ')} onchange={(event) => editor.edit([name, 'accents'], event.currentTarget.value.trim().split(/[\s,]+/).filter(Boolean))} />
				{/snippet}
			</Field>
		</fieldset>
		<fieldset class="editor_family">
			<legend>What each colour does</legend>
			{#each ROLES as role (role)}{@render choice(role, ['roles', role], hues, parent.roles[role])}{/each}
		</fieldset>
		{#each THEMES as theme (theme)}
			<fieldset class="editor_family">
				<legend>{theme} surfaces</legend>
				{#each Object.entries(parent.roles[theme]) as [key, value] (key)}{@render text(`${theme} ${key}`, ['roles', theme, key], value)}{/each}
			</fieldset>
		{/each}
		<fieldset class="editor_family">
			<legend>Fonts</legend>
			{#each FONTS as font (font)}{@render text(`${font} font`, ['fonts', font], parent.fonts[font] ?? parent.fonts.heading)}{/each}
		</fieldset>
		<fieldset class="editor_family">
			<legend>Shape</legend>
			{#each SHAPES as shape (shape)}{@render text(shape.replaceAll('_', ' '), ['shape', shape], parent.shape[shape])}{/each}
		</fieldset>
	{/key}

	<form onsubmit={add}>
		<Field label="New flavour" help="Lowercase letters, numbers and underscores">{#snippet children(control)}<input {...control} bind:value={added} />{/snippet}</Field>
		<button class="tk-button" disabled={!canAdd}>Add flavour</button>
	</form>
</div>
