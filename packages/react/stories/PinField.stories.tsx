import { PinField as Component } from '../src';
import type { Meta, StoryObj } from '@storybook/react-vite';

const meta = {
	title: 'Components/PinField',
	component: Component,
	args: { label: 'PIN', help: '4 numbers' },
} as Meta<typeof Component>;

export default meta;
type Story = StoryObj<typeof Component>;

export const Default: Story = {};
export const WithError: Story = { args: { error: 'That isn’t right' } };
