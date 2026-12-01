<script lang="ts">
	// A popover list of links and buttons, so the browser does Escape, pressing outside and focus
	import Button from './Button.svelte';

	const { label, items }: { label: string; items: { label: string; href?: string; onclick?: () => void }[] } = $props();

	const id = $props.id();
	let menu: HTMLElement | undefined = $state();

	function press(onclick?: () => void) {
		menu?.hidePopover();
		onclick?.();
	}
</script>

<Button variant="secondary" popovertarget={id}>{label}</Button>
<ul bind:this={menu} {id} class="tk-menu" popover="auto">
	{#each items as item (item.label)}
		<li>{#if item.href !== undefined}<a href={item.href}>{item.label}</a>{:else}<button type="button" onclick={() => press(item.onclick)}>{item.label}</button>{/if}</li>
	{/each}
</ul>
