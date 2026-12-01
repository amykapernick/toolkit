import { SkipLink as Component } from '../src';
import type { Meta, StoryObj } from '@storybook/react-vite';

const meta = {
	title: 'Components/SkipLink',
	component: Component,
	args: { href: '#storybook-root' },
} as Meta<typeof Component>;

export default meta;
type Story = StoryObj<typeof Component>;

export const Default: Story = {};
