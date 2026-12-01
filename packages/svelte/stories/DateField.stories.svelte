<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import { DateField } from '../src';

	const { Story } = defineMeta({
		title: 'Components/DateField',
		component: DateField,
		args: { label: 'Date' },
		argTypes: {},
	});
</script>

<Story name="Default" />
<Story name="Time" args={{ label: 'Start', type: 'time' }} />
