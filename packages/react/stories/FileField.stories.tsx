import { FileField as Component } from '../src';
import type { Meta, StoryObj } from '@storybook/react-vite';

const meta = {
	title: 'Components/FileField',
	component: Component,
	args: { label: 'Photos', accept: 'image/*', multiple: true },
} as Meta<typeof Component>;

export default meta;
type Story = StoryObj<typeof Component>;

export const Default: Story = {};
