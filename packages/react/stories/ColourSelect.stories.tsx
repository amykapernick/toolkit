import { ColourSelect as Component } from '../src';
import type { Meta, StoryObj } from '@storybook/react-vite';

const meta = {
	title: 'Components/ColourSelect',
	component: Component,
	args: { label: 'Colour', colours: ['green', 'navy', 'teal'] },
} as Meta<typeof Component>;

export default meta;
type Story = StoryObj<typeof Component>;

export const Default: Story = {};
