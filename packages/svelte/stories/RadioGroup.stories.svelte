<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import { RadioGroup } from '../src';

	const { Story } = defineMeta({
		title: 'Components/RadioGroup',
		component: RadioGroup,
		args: { legend: 'Dinner', options: [{ value: 'veg', label: 'Vegetarian' }, { value: 'fish', label: 'Fish', help: 'Barramundi' }] },
		argTypes: {},
	});
</script>

<Story name="Default" />
<Story name="With error" args={{ error: 'Choose one' }} />
