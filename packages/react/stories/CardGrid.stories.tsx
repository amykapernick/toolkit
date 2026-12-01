import { Card, CardGrid as Component } from '../src';
import type { Meta, StoryObj } from '@storybook/react-vite';

const meta = {
	title: 'Components/CardGrid',
	component: Component,
	args: { children: <><Card tag="li">One</Card><Card tag="li">Two</Card></> },
} as Meta<typeof Component>;

export default meta;
type Story = StoryObj<typeof Component>;

export const Default: Story = {};
