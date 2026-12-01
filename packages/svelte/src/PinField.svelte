<script lang="ts">
	// Password managers and pasting work, so a PIN doesn't have to be remembered (3.3.8)
	import type { HTMLInputAttributes } from 'svelte/elements';
	import Field from './Field.svelte';

	let { id, label, help, error, autocomplete = 'current-password', value = $bindable(''), ...rest }: { label: string; help?: string; error?: string | null; value?: string; } & HTMLInputAttributes = $props();
</script>

<Field id={id ?? undefined} {label} {help} {error}>
	{#snippet children(control)}
		<input {...rest} {...control} type="password" inputmode="numeric" pattern="[0-9]*" {autocomplete} bind:value />
	{/snippet}
</Field>
