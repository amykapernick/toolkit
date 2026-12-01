<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import { SearchField } from '../src';

	const { Story } = defineMeta({
		title: 'Components/SearchField',
		component: SearchField,
		args: { action: '/search' },
		argTypes: {},
	});
</script>

<Story name="Default" />
<Story name="Results" args={{ shortcut: 'k', results: [{ href: '/gifts', label: 'Gift list', detail: 'Page' }] }} />
