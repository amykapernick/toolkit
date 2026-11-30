<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import { Button, Modal } from '../src';

	const { Story } = defineMeta({
		title: 'Components/Modal',
		component: Modal,
		args: { title: 'Delete gift' },
		argTypes: {},
	});
</script>

<Story name="Default">
	{#snippet template(args)}
		<Button command="show-modal" commandfor="story-modal">Open modal</Button>
		<Modal {...args} id="story-modal"><p>This can’t be undone.</p></Modal>
	{/snippet}
</Story>
