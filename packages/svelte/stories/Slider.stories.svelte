<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import { Slider } from '../src';

	const { Story } = defineMeta({
		title: 'Components/Slider',
		component: Slider,
		args: { label: 'Amount', unit: '%' },
		argTypes: {},
	});
</script>

<Story name="Default" />
