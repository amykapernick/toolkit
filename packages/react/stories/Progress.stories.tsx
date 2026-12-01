import { Progress as Component } from '../src';
import type { Meta, StoryObj } from '@storybook/react-vite';

const meta = {
	title: 'Components/Progress',
	component: Component,
	args: { label: 'Printed', value: 3, max: 5 },
} as Meta<typeof Component>;

export default meta;
type Story = StoryObj<typeof Component>;

export const Default: Story = {};
export const Circle: Story = { args: { variant: 'circle', text: '3 of 5' } };
