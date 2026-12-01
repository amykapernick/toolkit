<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import { SiteFooter } from '../src';

	const { Story } = defineMeta({
		title: 'Components/SiteFooter',
		component: SiteFooter,
		args: { links: [{ href: '#gifts', label: 'Gifts' }, { href: '#guests', label: 'Guests' }, { href: '#day', label: 'The day' }] },
		argTypes: {},
	});
</script>

<Story name="Default">{#snippet template(args)}<SiteFooter {...args}><p>Made in Perth</p></SiteFooter>{/snippet}</Story>
