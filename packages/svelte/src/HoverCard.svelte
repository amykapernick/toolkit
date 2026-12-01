<script lang="ts">
	// More about a link or button, which can hold links of its own. Nothing should only be in here, as
	// it's hard to reach by touch. Only phrasing content fits, as it's inside a span
	import type { Snippet } from 'svelte';
	import Tooltip from './Tooltip.svelte';

	const { card, children }: { card: Snippet; children: Snippet } = $props();
</script>

<Tooltip {card} {children} />
