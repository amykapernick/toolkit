<script lang="ts">
	import type { Snippet } from 'svelte';

	const { title, level = 2, message, children }: { title: string; level?: 2 | 3 | 4; message?: string; children?: Snippet } = $props();
</script>

<div class="tk-empty">
	<svelte:element this={`h${level}`}>{title}</svelte:element>
	{#if message}<p>{message}</p>{/if}
	{@render children?.()}
</div>
