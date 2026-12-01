import { LinkCard as Component } from '../src';
import type { Meta, StoryObj } from '@storybook/react-vite';

const meta = {
	title: 'Components/LinkCard',
	component: Component,
	args: { href: '/gifts', title: 'Gift list', level: 2, children: <p>Three things left.</p> },
} as Meta<typeof Component>;

export default meta;
type Story = StoryObj<typeof Component>;

export const Default: Story = {};
export const Current: Story = { args: { current: true } };
