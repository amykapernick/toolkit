<script lang="ts">
	// The browser's own suggestions. To search somewhere else, change `options` in `oninput`
	import type { HTMLInputAttributes } from 'svelte/elements';
	import Field from './Field.svelte';

	let { id, label, help, error, options, value = $bindable(''), ...rest }: { label: string; help?: string; error?: string | null; options: string[]; value?: string; } & HTMLInputAttributes = $props();
	const uid = $props.id();
</script>

<Field id={id ?? undefined} {label} {help} {error}>
	{#snippet children(control)}
		<input {...rest} {...control} list="{uid}-options" autocomplete="off" bind:value />
		<datalist id="{uid}-options">{#each options as option (option)}<option value={option}></option>{/each}</datalist>
	{/snippet}
</Field>
