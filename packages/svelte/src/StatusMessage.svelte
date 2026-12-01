<script lang="ts">
	// Keep it on the page and change `message`, so screen readers announce it. Stays until it's dismissed,
	// as a timer could be too quick to read (2.2.1)
	import Button from './Button.svelte';

	const { message, tone = 'info', toast = false, ondismiss }: {
		message?: string | null;
		tone?: 'info' | 'success' | 'warning' | 'error';
		/** In the corner of the screen */
		toast?: boolean;
		ondismiss?: () => void;
	} = $props();
</script>

<div class="tk-status" data-tone={message ? tone : undefined} data-toast={toast ? '' : undefined}>
	<output>{message ?? ''}</output>
	{#if message && ondismiss}<Button variant="text" onclick={ondismiss}>Dismiss</Button>{/if}
</div>
