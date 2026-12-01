<script lang="ts">
	// A native modal <dialog>. The browser does the focus trap, Escape, backdrop click (closedby) and
	// returning focus. Open it with `bind:open`, or with no JavaScript:
	// <Button command="show-modal" commandfor="my-modal">…</Button> <Modal id="my-modal" …>
	import type { Snippet } from 'svelte';
	import Button from './Button.svelte';

	const uid = $props.id();
	let { id = uid, open = $bindable(false), side, title, children, actions }: {
		id?: string;
		open?: boolean;
		/** Makes it a drawer */
		side?: 'left' | 'right';
		title: string;
		children: Snippet;
		actions?: Snippet;
	} = $props();

	let dialog: HTMLDialogElement | undefined = $state();

	$effect(() => {
		if (!dialog) return;
		if (open && !dialog.open) dialog.showModal();
		if (!open && dialog.open) dialog.close();
	});
</script>

<dialog
	bind:this={dialog}
	{id}
	class="tk-modal"
	data-side={side}
	closedby="any"
	aria-labelledby="{id}-title"
	ontoggle={(event) => {
		// Opened by a command button rather than `open`
		if (event.newState === 'open' && dialog?.open) open = true;
	}}
	oncancel={(event) => {
		// Escape or the backdrop. `close` comes later, too late if something reopens it straight away.
		// A file input's own cancel event bubbles up to here, so check it's the dialog's
		if (event.target === dialog) open = false;
	}}
	onclose={() => {
		// Ignore a late `close` once it's open again
		if (!dialog?.open) open = false;
	}}
>
	<header class="tk-modal_head">
		<h2 id="{id}-title">{title}</h2>
		<Button variant="secondary" command="close" commandfor={id} onclick={() => (open = false)}>Close</Button>
	</header>
	{@render children()}
	{#if actions}<footer class="tk-modal_actions">{@render actions()}</footer>{/if}
</dialog>
