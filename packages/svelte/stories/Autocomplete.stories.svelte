<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import { Autocomplete } from '../src';

	const { Story } = defineMeta({
		title: 'Components/Autocomplete',
		component: Autocomplete,
		args: { label: 'Suburb', help: 'Start typing', options: ['Fremantle', 'Perth', 'Subiaco'] },
		argTypes: {},
	});
</script>

<Story name="Default" />
<Story name="With error" args={{ error: 'Choose a suburb' }} />
