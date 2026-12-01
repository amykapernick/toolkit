<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import { Button, ConfirmDialog } from '../src';

	const { Story } = defineMeta({ title: 'Components/ConfirmDialog', component: ConfirmDialog, argTypes: {} });
	let open = $state(false);
</script>

<Story name="Default">
	{#snippet template()}
		<Button onclick={() => (open = true)}>Open it</Button>
		<ConfirmDialog bind:open title="Delete gift?" onconfirm={() => {}}><p>This can’t be undone.</p></ConfirmDialog>
	{/snippet}
</Story>
