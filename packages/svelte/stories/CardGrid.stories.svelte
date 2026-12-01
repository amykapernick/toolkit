<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import { Card, CardGrid } from '../src';

	const { Story } = defineMeta({
		title: 'Components/CardGrid',
		component: CardGrid,
		args: {},
		argTypes: {},
	});
</script>

<Story name="Default">{#snippet template(args)}<CardGrid {...args}><Card tag="li">One</Card><Card tag="li">Two</Card></CardGrid>{/snippet}</Story>
