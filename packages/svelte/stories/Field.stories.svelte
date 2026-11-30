<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import { Field } from '../src';

	const { Story } = defineMeta({
		title: 'Components/Field',
		component: Field,
		args: { label: 'Name', help: 'As it appears on the invite' },
		argTypes: {},
	});
</script>

<Story name="Default" args={{}}>{#snippet template(args)}<Field {...args}>{#snippet children(control)}<input {...control} />{/snippet}</Field>{/snippet}</Story>
<Story name="With error" args={{ error: 'Enter a name' }}>{#snippet template(args)}<Field {...args}>{#snippet children(control)}<input {...control} />{/snippet}</Field>{/snippet}</Story>
