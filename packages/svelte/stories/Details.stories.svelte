<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import { Details } from '../src';

	const { Story } = defineMeta({
		title: 'Components/Details',
		component: Details,
		args: { summary: 'Parking' },
		argTypes: {},
	});
</script>

<Story name="Default">{#snippet template(args)}<Details {...args}><p>On the street.</p></Details>{/snippet}</Story>
<Story name="Open" args={{ open: true }}>{#snippet template(args)}<Details {...args}><p>On the street.</p></Details>{/snippet}</Story>
