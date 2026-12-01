import { CopyButton as Component } from '../src';
import type { Meta, StoryObj } from '@storybook/react-vite';

const meta = {
	title: 'Components/CopyButton',
	component: Component,
	args: { text: 'https://example.com', label: 'Copy link' },
} as Meta<typeof Component>;

export default meta;
type Story = StoryObj<typeof Component>;

export const Default: Story = {};
