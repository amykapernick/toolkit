<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import { Tabs } from '../src';

	const { Story } = defineMeta({
		title: 'Components/Tabs',
		component: Tabs,
		args: { label: 'Gift', active: 'one', tabs: [{ id: 'one', label: 'Details' }, { id: 'two', label: 'History' }] },
		argTypes: {},
	});
</script>

<Story name="Default">{#snippet template(args)}<Tabs {...args}>{#snippet panel(id)}<p>{id === 'one' ? 'Details panel' : 'History panel'}</p>{/snippet}</Tabs>{/snippet}</Story>
