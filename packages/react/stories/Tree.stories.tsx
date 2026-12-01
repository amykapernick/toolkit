import { Tree as Component } from '../src';
import type { Meta, StoryObj } from '@storybook/react-vite';

const meta = {
	title: 'Components/Tree',
	component: Component,
	args: { items: [{ label: 'House', open: true, children: [{ label: 'Kitchen', href: '/kitchen' }, { label: 'Laundry', href: '/laundry' }] }, { label: 'Garden' }] },
} as Meta<typeof Component>;

export default meta;
type Story = StoryObj<typeof Component>;

export const Default: Story = {};
