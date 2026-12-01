import { Switch as Component } from '../src';
import type { Meta, StoryObj } from '@storybook/react-vite';

const meta = {
	title: 'Components/Switch',
	component: Component,
	args: { label: 'Reminders', help: 'Once a week' },
} as Meta<typeof Component>;

export default meta;
type Story = StoryObj<typeof Component>;

export const Default: Story = {};
export const On: Story = { args: { defaultChecked: true } };
