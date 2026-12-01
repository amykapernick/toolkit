<script lang="ts">
	import type { Snippet } from 'svelte';
	import Button from './Button.svelte';
	import Modal from './Modal.svelte';

	let { open = $bindable(false), title, children, confirm = 'Delete', cancel = 'Cancel', tone = 'danger', onconfirm }: {
		open?: boolean;
		title: string;
		children: Snippet;
		confirm?: string;
		cancel?: string;
		tone?: 'success' | 'warning' | 'danger';
		onconfirm: () => void;
	} = $props();

	function confirmed() {
		open = false;
		onconfirm();
	}
</script>

<Modal bind:open {title} {children}>
	{#snippet actions()}
		<Button variant="secondary" onclick={() => (open = false)}>{cancel}</Button>
		<Button {tone} onclick={confirmed}>{confirm}</Button>
	{/snippet}
</Modal>
