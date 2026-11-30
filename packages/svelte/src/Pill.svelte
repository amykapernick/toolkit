<script lang="ts">
	import type { Snippet } from 'svelte';

	/** colour is any token name, e.g. "green" or "navy" */
	const { colour = 'primary', outline = false, children }: { colour?: string; outline?: boolean; children: Snippet } = $props();
</script>

<span class="tk-pill" data-variant={outline ? 'outline' : undefined} style:--pill_colour="var(--{colour})">{@render children()}</span>
