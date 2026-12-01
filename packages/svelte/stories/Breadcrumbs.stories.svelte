<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import { Breadcrumbs } from '../src';

	const { Story } = defineMeta({
		title: 'Components/Breadcrumbs',
		component: Breadcrumbs,
		args: { items: [{ href: '/gifts', label: 'Gifts' }, { href: '/guests', label: 'Guests' }, { href: '/day', label: 'The day' }] },
		argTypes: {},
	});
</script>

<Story name="Default" />
