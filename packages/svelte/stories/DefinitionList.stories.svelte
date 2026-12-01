<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import { DefinitionList } from '../src';

	const { Story } = defineMeta({
		title: 'Components/DefinitionList',
		component: DefinitionList,
		args: { items: [{ term: 'Guests', value: 80 }, { term: 'Replied', value: 64 }] },
		argTypes: {},
	});
</script>

<Story name="Default" />
<Story name="Stats" args={{ variant: 'stats' }} />
