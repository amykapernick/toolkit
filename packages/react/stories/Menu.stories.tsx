import { Menu as Component } from '../src';
import type { Meta, StoryObj } from '@storybook/react-vite';

const meta = {
	title: 'Components/Menu',
	component: Component,
	args: { label: 'More', items: [{ label: 'Edit' }, { label: 'See history', href: '/history' }] },
} as Meta<typeof Component>;

export default meta;
type Story = StoryObj<typeof Component>;

export const Default: Story = {};
