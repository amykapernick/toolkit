<script lang="ts">
	import type { Snippet } from 'svelte';

	const { title, children }: { title: string; children?: Snippet } = $props();
</script>

<header class="tk-page_title">
	<h1>{title}</h1>
	{@render children?.()}
</header>
