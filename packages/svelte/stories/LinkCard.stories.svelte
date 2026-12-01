<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import { LinkCard } from '../src';

	const { Story } = defineMeta({
		title: 'Components/LinkCard',
		component: LinkCard,
		args: { href: '#gifts', title: 'Gift list', level: 2 },
		argTypes: {},
	});
</script>

<Story name="Default">{#snippet template(args)}<LinkCard {...args}><p>Three things left.</p></LinkCard>{/snippet}</Story>
<Story name="Current" args={{ current: true }}>{#snippet template(args)}<LinkCard {...args}><p>Three things left.</p></LinkCard>{/snippet}</Story>
