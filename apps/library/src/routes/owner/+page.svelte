<script lang="ts">
	import { Button, Field, Notice } from '@amykapernick/svelte';

	const { form } = $props();
</script>

<svelte:head><title>Add a brand or project · Library</title></svelte:head>

<h1>Add a brand or project</h1>
<p>
	Give it an icon and a font for each job, and collections of the other icons it uses. It’s saved in the
	library folder, so it stays private. The toolkit’s flavours are listed already.
</p>
{#if form?.error}<Notice
		tone="error"
		live
	>
		{form.error}
	</Notice>{/if}
<form method="POST">
	<Field label="Name">
		{#snippet children(control)}<input
				{...control}
				name="name"
				required
			/>{/snippet}
	</Field>
	<fieldset>
		<legend>It’s a</legend>
		<label><input
				type="radio"
				name="kind"
				value="project"
				checked
			/> Project</label>
		<label><input
				type="radio"
				name="kind"
				value="brand"
			/> Brand</label>
	</fieldset>
	<Button type="submit">Add</Button>
</form>
