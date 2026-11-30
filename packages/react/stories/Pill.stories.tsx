import { Pill as Component } from '../src';
import type { Meta, StoryObj } from '@storybook/react-vite';

const meta = {
	title: 'Components/Pill',
	component: Component,
	args: { children: `In stock` },
	argTypes: { colour: { control: `select`, options: [`primary`, `purple_bright`, `purple`, `navy`, `blue`, `teal`, `green`, `red`, `pink`, `orange`, `yellow`] } },
} as Meta<typeof Component>;

export default meta;
type Story = StoryObj<typeof Component>;

export const Default: Story = {};
export const Green: Story = { args: { colour: `green` } };
export const Outline: Story = { args: { outline: true } };
