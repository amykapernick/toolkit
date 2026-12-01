import { DefinitionList as Component } from '../src';
import type { Meta, StoryObj } from '@storybook/react-vite';

const meta = {
	title: 'Components/DefinitionList',
	component: Component,
	args: { items: [{ term: 'Guests', value: 80 }, { term: 'Replied', value: 64 }] },
} as Meta<typeof Component>;

export default meta;
type Story = StoryObj<typeof Component>;

export const Default: Story = {};
export const Stats: Story = { args: { variant: 'stats' } };
