<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import { Avatar } from '../src';

	const { Story } = defineMeta({
		title: 'Components/Avatar',
		component: Avatar,
		args: { name: 'Alex Lee' },
		argTypes: {},
	});
</script>

<Story name="Default" />
<Story name="One word" args={{ name: 'Alex' }} />
