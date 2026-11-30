<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import { Pill } from '../src';

	const { Story } = defineMeta({
		title: 'Components/Pill',
		component: Pill,
		args: {},
		argTypes: { colour: { control: 'select', options: ['primary', 'purple_bright', 'purple', 'navy', 'blue', 'teal', 'green', 'red', 'pink', 'orange', 'yellow'] } },
	});
</script>

<Story name="Default" args={{}}>{#snippet template(args)}<Pill {...args}>In stock</Pill>{/snippet}</Story>
<Story name="Green" args={{ colour: 'green' }}>{#snippet template(args)}<Pill {...args}>In stock</Pill>{/snippet}</Story>
<Story name="Outline" args={{ outline: true }}>{#snippet template(args)}<Pill {...args}>In stock</Pill>{/snippet}</Story>
