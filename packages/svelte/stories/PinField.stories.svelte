<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import { PinField } from '../src';

	const { Story } = defineMeta({
		title: 'Components/PinField',
		component: PinField,
		args: { label: 'PIN', help: '4 numbers' },
		argTypes: {},
	});
</script>

<Story name="Default" />
<Story name="With error" args={{ error: 'That isn’t right' }} />
