<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import { ExternalLink } from '../src';

	const { Story } = defineMeta({
		title: 'Components/ExternalLink',
		component: ExternalLink,
		args: { href: 'https://example.com' },
		argTypes: {},
	});
</script>

<Story name="Default">{#snippet template(args)}<ExternalLink {...args}>Shop page</ExternalLink>{/snippet}</Story>
