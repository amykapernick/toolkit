<script lang="ts">
	import type { Snippet } from 'svelte';

	const { title, message, children }: { title: string; message?: string; children?: Snippet } = $props();
</script>

<div class="tk-empty">
	<h2>{title}</h2>
	{#if message}<p>{message}</p>{/if}
	{@render children?.()}
</div>
