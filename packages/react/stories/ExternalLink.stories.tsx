import { ExternalLink as Component } from '../src';
import type { Meta, StoryObj } from '@storybook/react-vite';

const meta = {
	title: 'Components/ExternalLink',
	component: Component,
	args: { href: `https://example.com`, children: `Shop page` },
	argTypes: {},
} as Meta<typeof Component>;

export default meta;
type Story = StoryObj<typeof Component>;

export const Default: Story = {};
