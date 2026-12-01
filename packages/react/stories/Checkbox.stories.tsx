import { Checkbox as Component } from '../src';
import type { Meta, StoryObj } from '@storybook/react-vite';

const meta = {
	title: 'Components/Checkbox',
	component: Component,
	args: { label: 'Coming to dinner', help: 'Vegetarian is fine' },
} as Meta<typeof Component>;

export default meta;
type Story = StoryObj<typeof Component>;

export const Default: Story = {};
export const WithError: Story = { args: { error: 'Say if you’re coming' } };
