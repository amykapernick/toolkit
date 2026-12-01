<script lang="ts">
	import Button from './Button.svelte';

	const { text, label = 'Copy' }: { text: string; label?: string } = $props();
	let status = $state('');

	async function copy() {
		status = '';
		try {
			await navigator.clipboard.writeText(text);
			status = 'Copied';
		}
		catch { status = 'Couldn’t copy. Select the text to copy it instead'; }
	}
</script>

<Button variant="secondary" onclick={copy}>{label}</Button>
<output>{status}</output>
