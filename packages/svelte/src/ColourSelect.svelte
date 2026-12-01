<script lang="ts">
	// `colours` are token names, like green
	import type { HTMLSelectAttributes } from 'svelte/elements';
	import Field from './Field.svelte';

	let { id, label, help, error, colours, value = $bindable(''), ...rest }: { label: string; help?: string; error?: string | null; colours: string[]; value?: string; } & HTMLSelectAttributes = $props();
</script>

<Field id={id ?? undefined} {label} {help} {error}>
	{#snippet children(control)}
		<span class="tk-colour_select">
			<span aria-hidden="true" style:background="var(--{value})"></span>
			<select {...rest} {...control} bind:value>
				{#each colours as colour (colour)}<option>{colour}</option>{/each}
			</select>
		</span>
	{/snippet}
</Field>
