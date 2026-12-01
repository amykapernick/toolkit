<script lang="ts">
	import type { HTMLInputAttributes } from 'svelte/elements';

	let { id: ownId, label, help, error, checked = $bindable(false), ...rest }: { label: string; help?: string; error?: string | null; checked?: boolean } & HTMLInputAttributes = $props();

	const uid = $props.id();
	const id = $derived(ownId ?? uid);
	const describedBy = $derived([help && `${id}-help`, error && `${id}-error`].filter(Boolean).join(' ') || undefined);
</script>

<div class="tk-check">
	<input {...rest} {id} type="checkbox" bind:checked aria-describedby={describedBy} aria-invalid={error ? 'true' : undefined} />
	<label for={id}>{label}</label>
	{#if help}<span class="tk-field_help" id="{id}-help">{help}</span>{/if}
	{#if error}<span class="tk-field_error" id="{id}-error">{error}</span>{/if}
</div>
