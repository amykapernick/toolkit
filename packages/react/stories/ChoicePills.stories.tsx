import { ChoicePills as Component } from '../src';
import type { Meta, StoryObj } from '@storybook/react-vite';

const meta = {
	title: 'Components/ChoicePills',
	component: Component,
	args: { legend: 'Who’s coming', options: [{ value: 'alex', label: 'Alex', count: 3 }, { value: 'sam', label: 'Sam' }] },
} as Meta<typeof Component>;

export default meta;
type Story = StoryObj<typeof Component>;

export const Default: Story = {};
export const Several: Story = { args: { multiple: true } };
