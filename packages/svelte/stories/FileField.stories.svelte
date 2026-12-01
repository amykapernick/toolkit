<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import { FileField } from '../src';

	const { Story } = defineMeta({
		title: 'Components/FileField',
		component: FileField,
		args: { label: 'Photos', accept: 'image/*', multiple: true },
		argTypes: {},
	});
</script>

<Story name="Default" />
