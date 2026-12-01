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

<Story name="Default">{#snippet template(args)}<ErrorSummary {...args} /><div class="tk-field"><label for="name">Name</label><input id="name" /></div>{/snippet}</Story>
