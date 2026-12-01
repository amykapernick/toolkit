import { SearchField as Component } from '../src';
import type { Meta, StoryObj } from '@storybook/react-vite';

const meta = {
	title: 'Components/SearchField',
	component: Component,
	args: { action: '/search' },
} as Meta<typeof Component>;

export default meta;
type Story = StoryObj<typeof Component>;

export const Default: Story = {};
export const Results: Story = { args: { shortcut: 'k', results: [{ href: '#gifts', label: 'Gift list', detail: 'Page' }] } };
