<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import { Button, Tooltip } from '../src';

	const { Story } = defineMeta({
		title: 'Components/Tooltip',
		component: Tooltip,
		args: { label: 'Saves straight away' },
		argTypes: {},
	});
</script>

<Story name="Default">{#snippet template(args)}<div style="padding: 3rem"><Tooltip {...args}>{#snippet children(id)}<Button aria-describedby={id}>Save</Button>{/snippet}</Tooltip></div>{/snippet}</Story>
