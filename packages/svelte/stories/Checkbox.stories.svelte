<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import { Checkbox } from '../src';

	const { Story } = defineMeta({
		title: 'Components/Checkbox',
		component: Checkbox,
		args: { label: 'Coming to dinner', help: 'Vegetarian is fine' },
		argTypes: {},
	});
</script>

<Story name="Default" />
<Story name="With error" args={{ error: 'Say if you’re coming' }} />
