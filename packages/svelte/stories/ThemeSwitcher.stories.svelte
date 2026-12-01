<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import { ThemeSwitcher } from '../src';

	const { Story } = defineMeta({
		title: 'Components/ThemeSwitcher',
		component: ThemeSwitcher,
		args: {},
		argTypes: {},
	});
</script>

<Story name="Default" />
