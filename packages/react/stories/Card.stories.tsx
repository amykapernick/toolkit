import { Card as Component } from '../src';
import type { Meta, StoryObj } from '@storybook/react-vite';

const meta = {
	title: 'Components/Card',
	component: Component,
	args: { children: <><h2>Gift list</h2><p>Three things left.</p></> },
	argTypes: { variant: { control: `select`, options: [`raised`, `plain`, `primary`] } },
} as Meta<typeof Component>;

export default meta;
type Story = StoryObj<typeof Component>;

export const Default: Story = {};
export const Plain: Story = { args: { variant: `plain` } };
export const Primary: Story = { args: { variant: `primary` } };
