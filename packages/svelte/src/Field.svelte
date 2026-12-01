<script lang="ts">
	// Label, help and error for any control. Spread the snippet's argument onto it:
	// <Field label="Name">{#snippet children(control)}<input {...control} />{/snippet}</Field>
	import type { Snippet } from 'svelte';

	type Control = { id: string; 'aria-describedby'?: string; 'aria-invalid'?: 'true' };
	const { id: ownId, label, help, error, children }: { id?: string; label: string; help?: string; error?: string | null; children: Snippet<[Control]> } = $props();

	const uid = $props.id();
	const id = $derived(ownId ?? uid);
	const describedBy = $derived([help && `${id}-help`, error && `${id}-error`].filter(Boolean).join(' ') || undefined);
</script>

<div class="tk-field">
	<label for={id}>{label}</label>
	{@render children({ id, 'aria-describedby': describedBy, 'aria-invalid': error ? 'true' : undefined })}
	{#if help}<span class="tk-field_help" id="{id}-help">{help}</span>{/if}
	{#if error}<span class="tk-field_error" id="{id}-error">{error}</span>{/if}
</div>
