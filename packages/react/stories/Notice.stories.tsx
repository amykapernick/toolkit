import { Notice as Component } from '../src';
import type { Meta, StoryObj } from '@storybook/react-vite';

const meta = {
	title: 'Components/Notice',
	component: Component,
	args: { children: <><strong>Note</strong> RSVPs close in May.</> },
	argTypes: { tone: { control: `select`, options: [`info`, `success`, `warning`, `error`] } },
} as Meta<typeof Component>;

export default meta;
type Story = StoryObj<typeof Component>;

export const Default: Story = {};
export const Success: Story = { args: { tone: `success` } };
export const Warning: Story = { args: { tone: `warning` } };
export const Error: Story = { args: { tone: `error` } };
