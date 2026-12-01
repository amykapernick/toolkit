<script lang="ts">
	// Shows on hover, focus and long press, stays while the pointer is on it, and Escape hides it
	// (WCAG 1.4.13). Give a focusable element the id passed to the snippet as aria-describedby.
	import { onDestroy, type Snippet } from 'svelte';

	/** `card` is for HoverCard, instead of a label */
	const { label, card, children }: { label?: string; card?: Snippet; children: Snippet<[string]> } = $props();
	const id = $props.id();
	let open = $state(false);
	let dismissed = $state(false);
	let timer: ReturnType<typeof setTimeout> | undefined;

	const end = () => {
		clearTimeout(timer);
		open = false;
	};
	onDestroy(() => clearTimeout(timer));
</script>

<!-- On the document, as a tooltip shown by hover doesn't have focus -->
<svelte:document onkeydown={(event) => { if (event.key === 'Escape') dismissed = true; }} />

<!-- svelte-ignore a11y_no_static_element_interactions (only follows what the pointer and focus do) -->
<span
	class="tk-tooltip"
	data-open={open}
	data-dismissed={dismissed}
	onmouseenter={() => (dismissed = false)}
	onfocusin={() => (dismissed = false)}
	ontouchstart={() => (timer = setTimeout(() => (open = true), 500))}
	ontouchend={end}
	ontouchcancel={end}
>
	{@render children(id)}
	{#if card}<span class="tk-hover_card">{@render card()}</span>{:else}<span role="tooltip" {id}>{label}</span>{/if}
</span>
