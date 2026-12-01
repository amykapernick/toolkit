import { ErrorSummary as Component } from '../src';
import type { Meta, StoryObj } from '@storybook/react-vite';

const meta = {
	title: 'Components/ErrorSummary',
	component: Component,
	args: { errors: [{ id: 'name', message: 'Enter a name' }] },
} as Meta<typeof Component>;

export default meta;
type Story = StoryObj<typeof Component>;

export const Default: Story = {
	render: (args) => <><Component {...args} /><div className="tk-field"><label htmlFor="name">Name</label><input id="name" /></div></>,
};
