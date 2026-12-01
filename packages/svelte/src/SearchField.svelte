<script lang="ts">
	// Sends the search to `action`, or use `onsearch` and give it the `results`. Ctrl or Cmd and the
	// `shortcut` key moves to it
	import Button from './Button.svelte';
	import Field from './Field.svelte';

	let { label = 'Search', name = 'q', value = $bindable(''), action, shortcut, results, oninput, onsearch }: {
		label?: string;
		name?: string;
		value?: string;
		action?: string;
		shortcut?: string;
		results?: { href: string; label: string; detail?: string }[];
		oninput?: (value: string) => void;
		onsearch?: (value: string) => void;
	} = $props();

	let input: HTMLInputElement | undefined = $state();

	function onkeydown(event: KeyboardEvent) {
		if (!shortcut || !(event.ctrlKey || event.metaKey) || event.key.toLowerCase() !== shortcut.toLowerCase()) return;
		event.preventDefault();
		input?.focus();
	}

	function onsubmit(event: SubmitEvent) {
		if (!onsearch) return;
		event.preventDefault();
		onsearch(value);
	}
</script>

<svelte:window {onkeydown} />

<search class="tk-search">
	<form {action} {onsubmit}>
		<Field {label} help={shortcut ? `Ctrl or Cmd and ${shortcut.toUpperCase()}` : undefined}>
			{#snippet children(control)}<input {...control} bind:this={input} type="search" {name} bind:value oninput={() => oninput?.(value)} />{/snippet}
		</Field>
		<Button type="submit">Search</Button>
	</form>
	<output>{#if results}{results.length} {results.length === 1 ? 'result' : 'results'}{/if}</output>
	{#if results?.length}
		<ul>{#each results as result (result.href)}<li><a href={result.href}>{result.label}{#if result.detail} <span>{result.detail}</span>{/if}</a></li>{/each}</ul>
	{/if}
</search>
