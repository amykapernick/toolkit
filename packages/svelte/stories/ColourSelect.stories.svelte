<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import { ColourSelect } from '../src';

	const { Story } = defineMeta({
		title: 'Components/ColourSelect',
		component: ColourSelect,
		args: { label: 'Colour', colours: ['green', 'navy', 'teal'] },
		argTypes: {},
	});
</script>

<Story name="Default" />
