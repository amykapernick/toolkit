import { Field as Component } from '../src';
import type { Meta, StoryObj } from '@storybook/react-vite';

const meta = {
	title: 'Components/Field',
	component: Component,
	args: { label: `Name`, help: `As it appears on the invite`, children: (control: object) => <input {...control} /> },
	argTypes: {},
} as Meta<typeof Component>;

export default meta;
type Story = StoryObj<typeof Component>;

export const Default: Story = {};
export const WithError: Story = { args: { error: `Enter a name` } };
export const Textarea: Story = { args: { label: `Notes`, children: (control: object) => <textarea {...control} /> } };
export const Select: Story = { args: { label: `Size`, children: (control: object) => <select {...control}><option>Small</option><option>Large</option></select> } };
