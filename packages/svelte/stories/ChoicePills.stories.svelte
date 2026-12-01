<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import { ChoicePills } from '../src';

	const { Story } = defineMeta({
		title: 'Components/ChoicePills',
		component: ChoicePills,
		args: { legend: 'Who’s coming', options: [{ value: 'alex', label: 'Alex', count: 3 }, { value: 'sam', label: 'Sam' }] },
		argTypes: {},
	});
</script>

<Story name="Default" />
<Story name="Several" args={{ multiple: true }} />
