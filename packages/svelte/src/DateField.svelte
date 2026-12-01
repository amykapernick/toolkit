<script lang="ts">
	// The browser's own picker. `type` can also be time, month or datetime-local
	import type { HTMLInputAttributes } from 'svelte/elements';
	import Field from './Field.svelte';

	let { id, label, help, error, type = 'date', value = $bindable(''), ...rest }: { label: string; help?: string; error?: string | null; type?: 'date' | 'time' | 'month' | 'week' | 'datetime-local'; value?: string; } & HTMLInputAttributes = $props();
</script>

<Field id={id ?? undefined} {label} {help} {error}>
	{#snippet children(control)}
		<input {...rest} {...control} {type} bind:value />
	{/snippet}
</Field>
