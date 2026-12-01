import { Steps as Component } from '../src';
import type { Meta, StoryObj } from '@storybook/react-vite';

const meta = {
	title: 'Components/Steps',
	component: Component,
	args: { steps: ['Details', 'Guests', 'Confirm'], current: 1 },
} as Meta<typeof Component>;

export default meta;
type Story = StoryObj<typeof Component>;

export const Default: Story = {};
