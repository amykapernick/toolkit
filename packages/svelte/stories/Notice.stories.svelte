<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import { Notice } from '../src';

	const { Story } = defineMeta({
		title: 'Components/Notice',
		component: Notice,
		args: {},
		argTypes: { tone: { control: 'select', options: ['info', 'success', 'warning', 'error'] } },
	});
</script>

<Story name="Info" args={{ tone: 'info' }}>{#snippet template(args)}<Notice {...args}><strong>Note</strong> RSVPs close in May.</Notice>{/snippet}</Story>
<Story name="Success" args={{ tone: 'success' }}>{#snippet template(args)}<Notice {...args}><strong>Note</strong> RSVPs close in May.</Notice>{/snippet}</Story>
<Story name="Warning" args={{ tone: 'warning' }}>{#snippet template(args)}<Notice {...args}><strong>Note</strong> RSVPs close in May.</Notice>{/snippet}</Story>
<Story name="Error" args={{ tone: 'error' }}>{#snippet template(args)}<Notice {...args}><strong>Note</strong> RSVPs close in May.</Notice>{/snippet}</Story>
