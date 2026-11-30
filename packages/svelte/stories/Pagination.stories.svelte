<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import { Pagination } from '../src';

	const { Story } = defineMeta({
		title: 'Components/Pagination',
		component: Pagination,
		args: { page: 4, total: 20, onchange: () => {} },
		argTypes: {},
	});
</script>

<Story name="Default" />
