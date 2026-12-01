<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import { Progress } from '../src';

	const { Story } = defineMeta({
		title: 'Components/Progress',
		component: Progress,
		args: { label: 'Printed', value: 3, max: 5 },
		argTypes: {},
	});
</script>

<Story name="Default" />
<Story name="Circle" args={{ variant: 'circle', text: '3 of 5' }} />
