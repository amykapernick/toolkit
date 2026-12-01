import { useState } from 'react';
import { Button, Drawer } from '../src';
import type { Meta, StoryObj } from '@storybook/react-vite';

const meta: Meta = { title: 'Components/Drawer' };
export default meta;

const Demo = () => {
	const [open, setOpen] = useState(false);
	return (
		<>
			<Button onClick={() => setOpen(true)}>Open it</Button>
			<Drawer open={open} onOpenChange={setOpen} title="Filters"><p>On the right.</p></Drawer>
		</>
	);
};

export const Default: StoryObj = { render: () => <Demo /> };
