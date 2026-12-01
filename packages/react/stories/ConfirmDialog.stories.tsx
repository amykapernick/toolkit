import { useState } from 'react';
import { Button, ConfirmDialog } from '../src';
import type { Meta, StoryObj } from '@storybook/react-vite';

const meta: Meta = { title: 'Components/ConfirmDialog' };
export default meta;

const Demo = () => {
	const [open, setOpen] = useState(false);
	return (
		<>
			<Button onClick={() => setOpen(true)}>Open it</Button>
			<ConfirmDialog open={open} onOpenChange={setOpen} title="Delete gift?" onConfirm={() => {}}><p>This can’t be undone.</p></ConfirmDialog>
		</>
	);
};

export const Default: StoryObj = { render: () => <Demo /> };
