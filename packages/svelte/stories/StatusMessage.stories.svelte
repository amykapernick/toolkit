<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import { StatusMessage } from '../src';

	const { Story } = defineMeta({
		title: 'Components/StatusMessage',
		component: StatusMessage,
		args: { message: 'Your changes are saved.', ondismiss: () => {} },
		argTypes: {},
	});
</script>

<Story name="Default" />
<Story name="Success" args={{ tone: 'success' }} />
<Story name="Warning" args={{ tone: 'warning' }} />
<Story name="Error" args={{ tone: 'error' }} />
<Story name="Toast" args={{ toast: true }} />
