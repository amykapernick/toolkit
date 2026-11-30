import { EmptyState as Component } from '../src';
import type { Meta, StoryObj } from '@storybook/react-vite';

const meta = {
	title: 'Components/EmptyState',
	component: Component,
	args: { title: `No gifts yet`, message: `Add the first one.` },
	argTypes: {},
} as Meta<typeof Component>;

export default meta;
type Story = StoryObj<typeof Component>;

export const Default: Story = {};
