<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import { SkipLink } from '../src';

	const { Story } = defineMeta({
		title: 'Components/SkipLink',
		component: SkipLink,
		args: { href: '#storybook-root' },
		argTypes: {},
	});
</script>

<Story name="Default" />
