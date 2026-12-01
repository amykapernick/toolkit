<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import { CopyButton } from '../src';

	const { Story } = defineMeta({
		title: 'Components/CopyButton',
		component: CopyButton,
		args: { text: 'https://example.com', label: 'Copy link' },
		argTypes: {},
	});
</script>

<Story name="Default" />
