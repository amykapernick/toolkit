<script lang="ts">
	import type { Snippet } from 'svelte';

	/** Ones with the same `name` open one at a time */
	let { summary, name, open = $bindable(false), children }: { summary: string; name?: string; open?: boolean; children: Snippet } = $props();
</script>

<details class="tk-details" {name} bind:open>
	<summary>{summary}</summary>
	{@render children()}
</details>
