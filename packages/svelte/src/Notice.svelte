<script lang="ts">
	import type { Snippet } from 'svelte';

	const { tone = 'info', children }: { tone?: 'info' | 'success' | 'warning' | 'error'; children: Snippet } = $props();
</script>

<div class="tk-notice" data-tone={tone} role={tone === 'error' ? 'alert' : 'status'}>{@render children()}</div>
