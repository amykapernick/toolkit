<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import { Switch } from '../src';

	const { Story } = defineMeta({
		title: 'Components/Switch',
		component: Switch,
		args: { label: 'Reminders', help: 'Once a week' },
		argTypes: {},
	});
</script>

<Story name="Default" />
<Story name="On" args={{ checked: true }} />
