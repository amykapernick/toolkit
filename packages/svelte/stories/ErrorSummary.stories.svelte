<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import { ErrorSummary } from '../src';

	const { Story } = defineMeta({
		title: 'Components/ErrorSummary',
		component: ErrorSummary,
		args: { errors: [{ id: 'name', message: 'Enter a name' }] },
		argTypes: {},
	});
</script>

<Story name="Default" />
