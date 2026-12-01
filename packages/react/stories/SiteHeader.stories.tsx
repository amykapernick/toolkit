import { SiteHeader as Component } from '../src';
import type { Meta, StoryObj } from '@storybook/react-vite';

const meta = {
	title: 'Components/SiteHeader',
	component: Component,
	args: { name: 'Wedding', href: '/home', current: '/guests', links: [{ href: '/gifts', label: 'Gifts' }, { href: '/guests', label: 'Guests' }, { href: '/day', label: 'The day' }] },
} as Meta<typeof Component>;

export default meta;
type Story = StoryObj<typeof Component>;

export const Default: Story = {};
