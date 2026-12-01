<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import { Button } from '../src';

	const { Story } = defineMeta({
		title: 'Components/Button',
		component: Button,
		args: {},
		argTypes: { variant: { control: 'select', options: ['primary', 'secondary', 'text'] }, tone: { control: 'select', options: ['success', 'warning', 'danger'] } },
	});
</script>

<Story name="Default" args={{}}>{#snippet template(args)}<Button {...args}>Save</Button>{/snippet}</Story>
<Story name="Secondary" args={{ variant: 'secondary' }}>{#snippet template(args)}<Button {...args}>Save</Button>{/snippet}</Story>
<Story name="Text" args={{ variant: 'text' }}>{#snippet template(args)}<Button {...args}>Save</Button>{/snippet}</Story>
<Story name="Success" args={{ tone: 'success' }}>{#snippet template(args)}<Button {...args}>Save</Button>{/snippet}</Story>
<Story name="Warning" args={{ tone: 'warning' }}>{#snippet template(args)}<Button {...args}>Save</Button>{/snippet}</Story>
<Story name="Danger" args={{ tone: 'danger' }}>{#snippet template(args)}<Button {...args}>Save</Button>{/snippet}</Story>
<Story name="Disabled" args={{ disabled: true }}>{#snippet template(args)}<Button {...args}>Save</Button>{/snippet}</Story>
<Story name="Busy" args={{ busy: true }}>{#snippet template(args)}<Button {...args}>Save</Button>{/snippet}</Story>
