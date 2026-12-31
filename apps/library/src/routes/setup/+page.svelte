<script lang="ts">
	import { Button, Field, Notice } from '@amykapernick/svelte';

	const { data, form } = $props();
</script>

<svelte:head><title>Library folder · Library</title></svelte:head>

<h1>Library folder</h1>
<p>
	The icons and fonts, and their tags, collections, brands and projects, live in one folder. Put it
	somewhere that syncs, like OneDrive (through rclone or the OneDrive app), a
	NAS share or Syncthing, and point the app on each computer at it.
</p>
{#if data.fromEnvironment}<Notice tone="info">
		LIBRARY_FOLDER (or ICONS_LIBRARY) is set, so it’s used instead of what’s saved here.
	</Notice>{/if}
{#if form?.error}<Notice
		tone="error"
		live
	>
		{form.error}
	</Notice>{/if}

<form method="POST">
	<Field
		label="Folder"
		help="It’s made if it doesn’t exist. Saved in ~/.config/library/config.json, only on this computer"
	>
		{#snippet children(control)}<input
				{...control}
				name="folder"
				value={data.library ?? ``}
				placeholder={data.suggestion}
				required
			/>{/snippet}
	</Field>
	<Button type="submit">Use this folder</Button>
</form>
