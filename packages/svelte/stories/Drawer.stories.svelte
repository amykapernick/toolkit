<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import { Button, Drawer } from '../src';

	const { Story } = defineMeta({ title: 'Components/Drawer', component: Drawer, argTypes: {} });
	let open = $state(false);
</script>

<Story name="Default">
	{#snippet template()}
		<Button onclick={() => (open = true)}>Open it</Button>
		<Drawer bind:open title="Filters"><p>On the right.</p></Drawer>
	{/snippet}
</Story>
