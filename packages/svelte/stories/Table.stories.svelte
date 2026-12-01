<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import { Table } from '../src';

	const { Story } = defineMeta({
		title: 'Components/Table',
		component: Table,
		args: { caption: 'Filament prices', columns: [{ key: 'name', label: 'Filament', sortable: true }, { key: 'cost', label: 'Cost', numeric: true, sortable: true }], rows: [{ name: 'PLA', cost: '$24.00' }, { name: 'PETG', cost: '$31.50' }] },
		argTypes: {},
	});
</script>

<Story name="Default" />
<Story name="Sorted" args={{ sort: { key: 'cost', direction: 'descending' } }} />
