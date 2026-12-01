import { Avatar as Component } from '../src';
import type { Meta, StoryObj } from '@storybook/react-vite';

const meta = {
	title: 'Components/Avatar',
	component: Component,
	args: { name: 'Alex Lee' },
} as Meta<typeof Component>;

export default meta;
type Story = StoryObj<typeof Component>;

export const Default: Story = {};
export const OneWord: Story = { args: { name: 'Alex' } };
