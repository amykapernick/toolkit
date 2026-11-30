<script lang="ts">
	// A native modal <dialog>: the browser traps focus, closes it on Escape and returns focus to
	// whatever opened it.
	import type { Snippet } from 'svelte';
	import Button from './Button.svelte';

	let { open = $bindable(false), title, children, actions }: {
		open?: boolean;
		title: string;
		children: Snippet;
		actions?: Snippet;
	} = $props();

	const id = $props.id();
	let dialog: HTMLDialogElement | undefined = $state();

	$effect(() => {
		if (!dialog) return;
		if (open && !dialog.open) dialog.showModal();
		if (!open && dialog.open) dialog.close();
	});
</script>

<dialog
	bind:this={dialog}
	class="tk-modal"
	aria-labelledby="{id}-title"
	oncancel={(event) => {
		// Escape. `close` comes later, too late if something reopens it straight away. A file input's
		// own cancel event bubbles up to here, so check it's the dialog's
		if (event.target === dialog) open = false;
	}}
	onclose={() => {
		// Ignore a late `close` once it's open again
		if (!dialog?.open) open = false;
	}}
	onclick={(event) => {
		if (event.target !== dialog) return;
		// The dialog's own padding is also a click on it, so check it was really the backdrop
		const box = dialog.getBoundingClientRect();
		const inside = event.clientX >= box.left && event.clientX <= box.right && event.clientY >= box.top && event.clientY <= box.bottom;
		if (!inside) open = false;
	}}
>
	<div class="tk-modal_head">
		<h2 id="{id}-title">{title}</h2>
		<Button variant="secondary" onclick={() => (open = false)}>Close</Button>
	</div>
	{@render children()}
	{#if actions}<div class="tk-modal_actions">{@render actions()}</div>{/if}
</dialog>
