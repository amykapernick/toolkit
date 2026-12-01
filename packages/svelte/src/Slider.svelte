<script lang="ts">
	import type { HTMLInputAttributes } from 'svelte/elements';
	import Field from './Field.svelte';

	let { id, label, help, error, min = 0, max = 100, step = 1, unit, value = $bindable(0), ...rest }: { label: string; help?: string; error?: string | null; value?: number; min?: number; max?: number; step?: number; unit?: string; } & HTMLInputAttributes = $props();
</script>

<Field id={id ?? undefined} {label} {help} {error}>
	{#snippet children(control)}
		<div class="tk-slider">
			<input {...rest} {...control} type="range" {min} {max} {step} bind:value />
			<label class="sr-only" for="{control.id}-number">{label}, as a number{unit ? ` in ${unit}` : ''}</label>
			<input id="{control.id}-number" type="number" {min} {max} {step} bind:value />
			{#if unit}<span aria-hidden="true">{unit}</span>{/if}
		</div>
	{/snippet}
</Field>
