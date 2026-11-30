<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import { Skeleton } from '../src';

	const { Story } = defineMeta({
		title: 'Components/Skeleton',
		component: Skeleton,
		args: { rows: 3 },
		argTypes: {},
	});
</script>

<Story name="Default" />
