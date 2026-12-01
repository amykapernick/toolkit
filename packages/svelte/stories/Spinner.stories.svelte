<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import { Spinner } from '../src';

	const { Story } = defineMeta({
		title: 'Components/Spinner',
		component: Spinner,
		args: {},
		argTypes: {},
	});
</script>

<Story name="Default" />
