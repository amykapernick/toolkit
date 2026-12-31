<script lang="ts">
	import { enhance } from '$app/forms';
	import { Button, Field, Notice } from '@amykapernick/svelte';

	const { form } = $props();
	let busy = $state(``);

	const track = (name: string) => () => {
		busy = name;
		return async ({ update }: { update: () => Promise<void> }) => {
			await update();
			busy = ``;
		};
	};
</script>

{#snippet result(which: string)}
	{#if form?.[which as keyof typeof form] && form?.error}<Notice
			tone="error"
			live
		>
			{form.error}
		</Notice>{/if}
	{#if form?.[which as keyof typeof form] && form?.message}<Notice
			tone="success"
			live
		>
			{form.message}
		</Notice>{/if}
{/snippet}

<svelte:head><title>Import · Library</title></svelte:head>

<h1>Import icons</h1>
<p>
	Icons are cleaned up on the way in (scripts and extra markup taken out). One
	with the same name in the same set is replaced.
</p>

<section aria-labelledby="files-heading">
	<h2 id="files-heading">SVG files</h2>
	<form
		method="POST"
		action="?/upload"
		enctype="multipart/form-data"
		use:enhance={track(`upload`)}
	>
		<Field label="Files">
			{#snippet children(control)}<input
					{...control}
					type="file"
					name="files"
					accept=".svg,image/svg+xml"
					multiple
					required
				/>{/snippet}
		</Field>
		<Field
			label="Set"
			help="A new or existing set, like “custom” or “phosphor-bold”"
		>
			{#snippet children(control)}<input
					{...control}
					name="set"
					required
				/>{/snippet}
		</Field>
		<Button
			type="submit"
			disabled={busy === `upload`}
		>
			Import files
		</Button>
		{@render result(`upload`)}
	</form>
</section>

<section aria-labelledby="folder-heading">
	<h2 id="folder-heading">A folder on this computer</h2>
	<p>
		Every SVG in it and the folders inside it, keeping those folders. Use
		this for an export from Nucleo or an icon pack you’ve downloaded.
	</p>
	<form
		method="POST"
		action="?/folder"
		use:enhance={track(`folder`)}
	>
		<Field label="Folder">
			{#snippet children(control)}<input
					{...control}
					name="folder"
					required
				/>{/snippet}
		</Field>
		<Field label="Set">
			{#snippet children(control)}<input
					{...control}
					name="set"
					required
				/>{/snippet}
		</Field>
		<Button
			type="submit"
			disabled={busy === `folder`}
		>
			Import folder
		</Button>
		{@render result(`folder`)}
	</form>
</section>

<section aria-labelledby="svgrepo-heading">
	<h2 id="svgrepo-heading">An SVG Repo collection</h2>
	<p>
		Every icon on every page of the collection becomes a set. It fetches one
		thing a second, as SVG Repo asks, so it takes about a second per icon.
		The licence is saved with the set; check it before using the icons.
	</p>
	<form
		method="POST"
		action="?/svgrepo"
		use:enhance={track(`svgrepo`)}
	>
		<Field
			label="Collection link"
			help="Like https://www.svgrepo.com/collection/medical-line-icons-vector-collection/"
		>
			{#snippet children(control)}<input
					{...control}
					type="url"
					name="url"
					required
				/>{/snippet}
		</Field>
		<Button
			type="submit"
			disabled={busy === `svgrepo`}
		>
			{busy === `svgrepo` ? `Importing…` : `Import collection`}
		</Button>
		{#if busy === `svgrepo`}<p role="status">
				Importing. Leave this page open until it finishes.
			</p>{/if}
		{@render result(`svgrepo`)}
		{#if form?.svgrepo && form?.set}<p>
				<a href="/?set={form.set}">See the new set</a>
			</p>{/if}
	</form>
</section>
