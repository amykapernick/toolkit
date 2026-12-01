import { Slider as Component } from '../src';
import type { Meta, StoryObj } from '@storybook/react-vite';

const meta = {
	title: 'Components/Slider',
	component: Component,
	args: { label: 'Amount', unit: '%' },
} as Meta<typeof Component>;

export default meta;
type Story = StoryObj<typeof Component>;

export const Default: Story = {};
