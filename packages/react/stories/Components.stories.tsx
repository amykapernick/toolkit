import { useState } from 'react';
import * as ui from '../src';
import type { Meta, StoryObj } from '@storybook/react-vite';

const meta: Meta = { title: 'Components/Interactive' };
export default meta;
type Story = StoryObj;

const tabs = [{ id: `one`, label: `Details` }, { id: `two`, label: `History` }];

const TabsDemo = () => {
	const [active, setActive] = useState(`one`);
	return <ui.Tabs label="Gift" tabs={tabs} active={active} onChange={setActive} panel={(id) => <p>{id === `one` ? `Details panel` : `History panel`}</p>} />;
};

const SegmentedDemo = () => {
	const [value, setValue] = useState(`day`);
	return <ui.SegmentedToggle legend="View" options={[{ value: `day`, label: `Day` }, { value: `week`, label: `Week` }]} value={value} onChange={setValue} />;
};

const PaginationDemo = () => {
	const [page, setPage] = useState(1);
	return <ui.Pagination page={page} total={20} onChange={setPage} />;
};

const ModalDemo = () => {
	const [open, setOpen] = useState(false);
	return (
		<>
			<ui.Button onClick={() => setOpen(true)}>Open modal</ui.Button>
			<ui.Modal open={open} onOpenChange={setOpen} title="Delete gift" actions={<ui.Button tone="danger" onClick={() => setOpen(false)}>Delete</ui.Button>}><p>This can’t be undone.</p></ui.Modal>
		</>
	);
};

export const Tabs: Story = { render: () => <TabsDemo /> };
export const SegmentedToggle: Story = { render: () => <SegmentedDemo /> };
export const Pagination: Story = { render: () => <PaginationDemo /> };
export const Modal: Story = { render: () => <ModalDemo /> };
/** No state needed: the button opens it by id */
export const ModalWithCommand: Story = {
	render: () => (
		<>
			<ui.Button command="show-modal" commandfor="by-command">Open modal</ui.Button>
			<ui.Modal id="by-command" title="Opened by the browser"><p>No state needed.</p></ui.Modal>
		</>
	),
};
export const Tooltip: Story = { render: () => <div style={{ padding: `3rem` }}><ui.Tooltip label="Saves straight away">{(id) => <ui.Button aria-describedby={id}>Save</ui.Button>}</ui.Tooltip></div> };
