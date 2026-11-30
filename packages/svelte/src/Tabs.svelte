<script lang="ts">
	// https://www.w3.org/WAI/ARIA/apg/patterns/tabs/
	import type { Snippet } from 'svelte';
	import { nextIndex } from '@amykapernick/utils';

	let { label, tabs, active = $bindable(), panel }: {
		label: string;
		tabs: { id: string; label: string }[];
		active: string;
		panel: Snippet<[string]>;
	} = $props();

	const id = $props.id();
	const buttons: HTMLButtonElement[] = $state([]);

	function onkeydown(event: KeyboardEvent, index: number) {
		const next = nextIndex(event.key, index, tabs.length);
		if (next === null) return;
		event.preventDefault();
		active = tabs[next].id;
		buttons[next]?.focus();
	}
</script>

<div class="tk-tabs" role="tablist" aria-label={label}>
	{#each tabs as tab, index (tab.id)}
		<button
			bind:this={buttons[index]}
			type="button"
			role="tab"
			id="{id}-tab-{tab.id}"
			aria-selected={active === tab.id}
			aria-controls="{id}-panel-{tab.id}"
			tabindex={active === tab.id ? 0 : -1}
			onclick={() => (active = tab.id)}
			onkeydown={(event) => onkeydown(event, index)}>{tab.label}</button>
	{/each}
</div>
{#each tabs as tab (tab.id)}
	<div role="tabpanel" id="{id}-panel-{tab.id}" aria-labelledby="{id}-tab-{tab.id}" tabindex="0" hidden={active !== tab.id}>
		{#if active === tab.id}{@render panel(tab.id)}{/if}
	</div>
{/each}
