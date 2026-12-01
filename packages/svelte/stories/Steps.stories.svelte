<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import { Steps } from '../src';

	const { Story } = defineMeta({
		title: 'Components/Steps',
		component: Steps,
		args: { steps: ['Details', 'Guests', 'Confirm'], current: 1 },
		argTypes: {},
	});
</script>

<Story name="Default" />
