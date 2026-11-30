<script lang="ts">
	import type { Snippet } from 'svelte';

	/** `live` is for one that appears after something happens, so screen readers announce it */
	const { tone = 'info', live = false, children }: { tone?: 'info' | 'success' | 'warning' | 'error'; live?: boolean; children: Snippet } = $props();
</script>

<svelte:element this={live ? 'output' : 'div'} class="tk-notice" data-tone={tone}>{@render children()}</svelte:element>
