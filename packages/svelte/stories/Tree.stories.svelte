<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import { Tree } from '../src';

	const { Story } = defineMeta({
		title: 'Components/Tree',
		component: Tree,
		args: { items: [{ label: 'House', open: true, children: [{ label: 'Kitchen', href: '#kitchen' }, { label: 'Laundry', href: '#laundry' }] }, { label: 'Garden' }] },
		argTypes: {},
	});
</script>

<Story name="Default" />
