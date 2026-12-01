import { Button as Component } from '../src';
import type { Meta, StoryObj } from '@storybook/react-vite';

const meta = {
	title: 'Components/Button',
	component: Component,
	args: { children: `Save` },
	argTypes: { variant: { control: `select`, options: [`primary`, `secondary`, `text`] }, tone: { control: `select`, options: [`success`, `warning`, `danger`] } },
} as Meta<typeof Component>;

export default meta;
type Story = StoryObj<typeof Component>;

export const Default: Story = {};
export const Secondary: Story = { args: { variant: `secondary` } };
export const Text: Story = { args: { variant: `text` } };
export const Success: Story = { args: { tone: `success` } };
export const Warning: Story = { args: { tone: `warning` } };
export const Danger: Story = { args: { tone: `danger` } };
export const Busy: Story = { args: { busy: true } };
export const Disabled: Story = { args: { disabled: true } };
export const Link: Story = { args: { href: `#`, children: `Read more` } };
