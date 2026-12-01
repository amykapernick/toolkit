<script lang="ts">
	// A Modal at the side of the screen
	import type { ComponentProps } from 'svelte';
	import Modal from './Modal.svelte';

	let { open = $bindable(false), side = 'right', ...rest }: ComponentProps<typeof Modal> = $props();
</script>

<Modal {...rest} {side} bind:open />
