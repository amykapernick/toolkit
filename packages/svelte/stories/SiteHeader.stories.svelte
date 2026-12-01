<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import { SiteHeader } from '../src';

	const { Story } = defineMeta({
		title: 'Components/SiteHeader',
		component: SiteHeader,
		args: { name: 'Wedding', href: '/home', current: '/guests', links: [{ href: '/gifts', label: 'Gifts' }, { href: '/guests', label: 'Guests' }, { href: '/day', label: 'The day' }] },
		argTypes: {},
	});
</script>

<Story name="Default" />
