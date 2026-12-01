<script>
	import { Button, Modal, SegmentedToggle } from '@amykapernick/svelte';
	import { THEMES } from '@amykapernick/tokens';
	import { onMount } from 'svelte';
	import Colours from './Colours.svelte';
	import Components from './Components.svelte';
	import Palette from './Palette.svelte';
	import Picker from './Picker.svelte';
	import Settings from './Settings.svelte';
	import { editor } from './state.svelte.js';

	const views = { components: ['By component', Components], palette: ['Palette', Palette], colours: ['All colours', Colours], options: ['Settings', Settings] };

	const { content = {}, picture = null } = $props();

	let hash = $state('components');
	let diff = $state('');
	let logOpen = $state(false);

	const view = $derived(views[hash.split('-')[0]] ? hash.split('-')[0] : 'components');

	const readHash = () => (hash = location.hash.slice(1) || 'components');

	const showLog = async () => {
		logOpen = true;
		diff = editor.canSave ? (await (await fetch('/__flavours/log')).json()).diff : '';
	};

	onMount(() => {
		Object.assign(editor, { content, picture });
		readHash();
		editor.load();
	});
</script>

<svelte:window onhashchange={readHash} />

<header class="editor_bar">
	<h1>Flavours</h1>
	<label>
		Flavour
		<select bind:value={editor.name}>
			{#each Object.entries(editor.flavours) as [name, { label }] (name)}<option value={name}>{label}</option>{/each}
			<option value="all">All</option>
		</select>
	</label>
	<SegmentedToggle legend="Theme" options={[...THEMES, 'all'].map((value) => ({ value, label: value[0].toUpperCase() + value.slice(1) }))} bind:value={editor.theme} />
	<ul class="tk-segmented_options">
		{#each Object.entries(views) as [id, [label]] (id)}
			<li><a href="#{id}" aria-current={view === id ? 'page' : undefined}>{label}</a></li>
		{/each}
	</ul>
	<Button variant="secondary" disabled={!editor.history.length} onclick={() => editor.undo()}>Undo</Button>
	<Button variant="secondary" onclick={() => editor.load()}>Reload</Button>
	<Button variant="secondary" onclick={showLog}>Log</Button>
</header>

<output class="editor_status">
	{#if editor.problem}{editor.problem}
	{:else if editor.saving}Saving…
	{:else if !editor.canSave}Trying things out only. Run npm run dev to save.
	{:else if editor.problems.length}{editor.problems.length} below AAA
	{:else}Everything on show is AAA
	{/if}
</output>

{#each Object.entries(views) as [id, [, View]] (id)}
	<section {id} hidden={view !== id}>
		{#if view === id}<View part={hash.split('-').slice(1).join('-')} />{/if}
	</section>
{/each}

<Picker />

<Modal title="Log" bind:open={logOpen}>
	<h3>Saved since this page loaded</h3>
	{#if editor.written.length}<ol>{#each editor.written as line, index (index)}<li>{line}</li>{/each}</ol>{:else}<p>Nothing yet.</p>{/if}
	<h3>Not committed</h3>
	{#if diff}<pre>{diff}</pre>{:else}<p>No changes to flavours.json.</p>{/if}
</Modal>
