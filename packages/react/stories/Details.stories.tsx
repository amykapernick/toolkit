import { Details as Component } from '../src';
import type { Meta, StoryObj } from '@storybook/react-vite';

const meta = {
	title: 'Components/Details',
	component: Component,
	args: { summary: 'Parking', children: <p>On the street.</p> },
} as Meta<typeof Component>;

export default meta;
type Story = StoryObj<typeof Component>;

export const Default: Story = {};
export const Open: Story = { args: { open: true } };
