import { RadioGroup as Component } from '../src';
import type { Meta, StoryObj } from '@storybook/react-vite';

const meta = {
	title: 'Components/RadioGroup',
	component: Component,
	args: { legend: 'Dinner', options: [{ value: 'veg', label: 'Vegetarian' }, { value: 'fish', label: 'Fish', help: 'Barramundi' }] },
} as Meta<typeof Component>;

export default meta;
type Story = StoryObj<typeof Component>;

export const Default: Story = {};
export const WithError: Story = { args: { error: 'Choose one' } };
