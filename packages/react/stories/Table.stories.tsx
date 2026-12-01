import { Table as Component } from '../src';
import type { Meta, StoryObj } from '@storybook/react-vite';

const meta = {
	title: 'Components/Table',
	component: Component,
	args: { caption: 'Filament prices', columns: [{ key: 'name', label: 'Filament', sortable: true }, { key: 'cost', label: 'Cost', numeric: true, sortable: true }], rows: [{ name: 'PLA', cost: '$24.00' }, { name: 'PETG', cost: '$31.50' }] },
} as Meta<typeof Component>;

export default meta;
type Story = StoryObj<typeof Component>;

export const Default: Story = {};
export const Sorted: Story = { args: { sort: { key: 'cost', direction: 'descending' } } };
