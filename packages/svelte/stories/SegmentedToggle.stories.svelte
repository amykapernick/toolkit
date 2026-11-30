<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import { SegmentedToggle } from '../src';

	const { Story } = defineMeta({
		title: 'Components/SegmentedToggle',
		component: SegmentedToggle,
		args: { legend: 'View', value: 'day', options: [{ value: 'day', label: 'Day' }, { value: 'week', label: 'Week' }] },
		argTypes: {},
	});
</script>

<Story name="Default" />
