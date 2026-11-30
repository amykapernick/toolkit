import { PageTitle as Component } from '../src';
import type { Meta, StoryObj } from '@storybook/react-vite';

const meta = {
	title: 'Components/PageTitle',
	component: Component,
	args: { title: 'Gifts' },
	argTypes: {},
} as Meta<typeof Component>;

export default meta;
type Story = StoryObj<typeof Component>;

export const Default: Story = {};
