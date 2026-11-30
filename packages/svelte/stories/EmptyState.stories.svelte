<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import { EmptyState } from '../src';

	const { Story } = defineMeta({
		title: 'Components/EmptyState',
		component: EmptyState,
		args: { title: 'No gifts yet', message: 'Add the first one.' },
		argTypes: {},
	});
</script>

<Story name="Default" />
