<script lang="ts">
	import { enhance } from '$app/forms';
	import { Button, Field, Notice } from '@amykapernick/svelte';
	import IconDetails from '#lib/components/IconDetails/index.svelte';
	import IconGrid from '#lib/components/IconGrid/index.svelte';
	import type { Icon } from '#lib/types.ts';

	const { data, form } = $props();
	let chosen: Icon | null = $state(null);
	let open = $state(false);
	const current = $derived(
		chosen && (data.icons.find((icon) => icon.id === chosen?.id) ?? chosen)
	);
	const folder = $derived(data.links[data.slug] ?? ``);
	const keep =
		() =>
		async ({
			update,
		}: {
			update: (options: { reset: boolean }) => Promise<void>;
		}) =>
			update({ reset: false });
</script>

<svelte:head><title>{data.collection.name} · Library</title></svelte:head>

<h1>{data.collection.name}</h1>
<p>
	{#if data.collection.for}For
		<a href="/{data.collection.for}">
			{data.owners.find((owner) => owner.ref === data.collection.for)?.name ?? data.collection.for}
		</a>.
	{/if}
	{data.icons.length} icons.
	{#if folder}Syncs to <code>{folder}</code> on this computer whenever it changes.{:else}Not
		synced to a folder on this computer.{/if}
</p>

{#if form?.error}<Notice
		tone="error"
		live
	>
		{form.error}
	</Notice>{/if}
{#if form?.message}<Notice
		tone="success"
		live
	>
		{form.message}
	</Notice>{/if}
{#if form?.syncErrors}<Notice
		tone="warning"
		live
	>
		Couldn’t sync {form.syncErrors.join(`; `)}
	</Notice>{/if}
{#if data.missing.length}<Notice tone="warning">
		Not in the library any more: {data.missing.join(`, `)}
	</Notice>{/if}

<div class="toolbar">
	{#if folder}
		<form
			method="POST"
			action="?/sync"
			use:enhance
		>
			<Button type="submit">Sync now</Button>
		</form>
	{/if}
	<Button
		variant="secondary"
		href="/collections/{data.slug}/sprite.svg"
		download
	>
		Download as a sprite
	</Button>
</div>

<details>
	<summary>Settings</summary>
	<form
		method="POST"
		action="?/settings"
		use:enhance={keep}
	>
		<Field label="Name">
			{#snippet children(control)}<input
					{...control}
					name="name"
					value={data.collection.name}
					required
				/>{/snippet}
		</Field>
		<Field
			label="For"
			help="The flavour, brand or project that uses these icons. Its page lists them"
		>
			{#snippet children(control)}
				<select
					{...control}
					name="for"
					value={data.collection.for ?? ``}
				>
					<option value="">Nothing in particular</option>
					{#each data.owners as owner (owner.ref)}<option value={owner.ref}>
							{owner.name} ({owner.kind})
						</option>{/each}
				</select>
			{/snippet}
		</Field>
		<Field
			label="Folder on this computer"
			help="For example the icons folder in a repo. Only files this app wrote there are ever removed. Leave it empty to stop syncing"
		>
			{#snippet children(control)}<input
					{...control}
					name="folder"
					value={folder}
				/>{/snippet}
		</Field>
		<fieldset>
			<legend>Write it as</legend>
			<label>
				<input
					type="radio"
					name="format"
					value="files"
					checked={data.collection.format !== `sprite`}
				/> One SVG file per icon
			</label>
			<label>
				<input
					type="radio"
					name="format"
					value="sprite"
					checked={data.collection.format === `sprite`}
				/>
				One sprite.svg, used as
				<code>&lt;use href="sprite.svg#name"&gt;</code>
			</label>
		</fieldset>
		<Field
			label="Colour"
			help="currentColor follows the text colour; empty keeps the icons’ own colours"
		>
			{#snippet children(control)}<input
					{...control}
					name="colour"
					value={data.collection.style.colour}
					list="colours"
				/>{/snippet}
		</Field>
		<datalist id="colours"><option value="currentColor"></option></datalist>
		<Field
			label="Stroke width"
			help="Empty keeps the original"
		>
			{#snippet children(control)}<input
					{...control}
					name="stroke"
					type="number"
					min="0"
					step="0.25"
					value={data.collection.style.stroke}
				/>{/snippet}
		</Field>
		<Field
			label="Size in pixels"
			help="Empty leaves width and height off"
		>
			{#snippet children(control)}<input
					{...control}
					name="size"
					type="number"
					min="1"
					value={data.collection.style.size}
				/>{/snippet}
		</Field>
		<Button type="submit">Save settings</Button>
	</form>
	<form
		method="POST"
		action="?/delete"
	>
		<p>
			Deleting the collection leaves its icons in the library and its
			synced files where they are.
		</p>
		<Button
			type="submit"
			variant="secondary"
			tone="danger"
		>
			Delete {data.collection.name}
		</Button>
	</form>
</details>

<h2>Icons</h2>
<form
	id="bulk"
	method="POST"
	action="?/remove"
	use:enhance
>
	<Button
		type="submit"
		variant="secondary"
	>
		Remove the selected icons
	</Button>
</form>
<IconGrid
	icons={data.icons}
	form="bulk"
	onopen={(icon) => ((chosen = icon), (open = true))}
/>

<IconDetails
	icon={current}
	bind:open
	collections={data.collections}
	sources={data.sources}
/>
