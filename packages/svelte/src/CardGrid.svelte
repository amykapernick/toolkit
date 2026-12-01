<script lang="ts">
	import type { Snippet } from 'svelte';

	/** Put `<Card tag="li">` or `<LinkCard tag="li">` in it */
	const { children }: { children: Snippet } = $props();
</script>

<ul class="tk-card_grid">{@render children()}</ul>
