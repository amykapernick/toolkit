import { DateField as Component } from '../src';
import type { Meta, StoryObj } from '@storybook/react-vite';

const meta = {
	title: 'Components/DateField',
	component: Component,
	args: { label: 'Date' },
} as Meta<typeof Component>;

export default meta;
type Story = StoryObj<typeof Component>;

export const Default: Story = {};
export const Time: Story = { args: { label: 'Start', type: 'time' } };
