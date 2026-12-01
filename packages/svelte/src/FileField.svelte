<script lang="ts">
	import type { HTMLInputAttributes } from 'svelte/elements';
	import Field from './Field.svelte';

	let { id, label, help, error, files = $bindable(), ...rest }: { label: string; help?: string; error?: string | null; files?: FileList | null } & HTMLInputAttributes = $props();
	let chosen: { name: string; url: string | null }[] = $state([]);

	$effect(() => {
		const urls = [...files ?? []].map((file) => ({ name: file.name, url: file.type.startsWith('image/') ? URL.createObjectURL(file) : null }));
		chosen = urls;
		return () => urls.forEach(({ url }) => url && URL.revokeObjectURL(url));
	});
</script>

<Field id={id ?? undefined} {label} {help} {error}>
	{#snippet children(control)}<input {...rest} {...control} type="file" bind:files />{/snippet}
</Field>
{#if chosen.length}
	<ul class="tk-file_chosen">
		{#each chosen as { name, url }, index (index)}<li>{#if url}<img src={url} alt="" />{/if}{name}</li>{/each}
	</ul>
{/if}
