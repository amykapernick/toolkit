<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import { Card } from '../src';

	const { Story } = defineMeta({
		title: 'Components/Card',
		component: Card,
		args: {},
		argTypes: { variant: { control: 'select', options: ['raised', 'plain', 'primary'] } },
	});
</script>

<Story name="Default" args={{}}>{#snippet template(args)}<Card {...args}><h2>Gift list</h2><p>Three things left.</p></Card>{/snippet}</Story>
<Story name="Plain" args={{ variant: 'plain' }}>{#snippet template(args)}<Card {...args}><h2>Gift list</h2><p>Three things left.</p></Card>{/snippet}</Story>
<Story name="Primary" args={{ variant: 'primary' }}>{#snippet template(args)}<Card {...args}><h2>Gift list</h2><p>Three things left.</p></Card>{/snippet}</Story>
