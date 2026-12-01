import { Autocomplete as Component } from '../src';
import type { Meta, StoryObj } from '@storybook/react-vite';

const meta = {
	title: 'Components/Autocomplete',
	component: Component,
	args: { label: 'Suburb', help: 'Start typing', options: ['Fremantle', 'Perth', 'Subiaco'] },
} as Meta<typeof Component>;

export default meta;
type Story = StoryObj<typeof Component>;

export const Default: Story = {};
export const WithError: Story = { args: { error: 'Choose a suburb' } };
