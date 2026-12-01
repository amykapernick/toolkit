import { SiteFooter as Component } from '../src';
import type { Meta, StoryObj } from '@storybook/react-vite';

const meta = {
	title: 'Components/SiteFooter',
	component: Component,
	args: { links: [{ href: '#gifts', label: 'Gifts' }, { href: '#guests', label: 'Guests' }, { href: '#day', label: 'The day' }], children: <p>Made in Perth</p> },
} as Meta<typeof Component>;

export default meta;
type Story = StoryObj<typeof Component>;

export const Default: Story = {};
