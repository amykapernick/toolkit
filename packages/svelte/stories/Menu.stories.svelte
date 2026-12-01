<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import { Menu } from '../src';

	const { Story } = defineMeta({
		title: 'Components/Menu',
		component: Menu,
		args: { label: 'More', items: [{ label: 'Edit' }, { label: 'See history', href: '/history' }] },
		argTypes: {},
	});
</script>

<Story name="Default" />
