<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import { PageTitle } from '../src';

	const { Story } = defineMeta({
		title: 'Components/PageTitle',
		component: PageTitle,
		args: { title: 'Gifts' },
		argTypes: {},
	});
</script>

<Story name="Default" />
