import { useState } from 'react';
import { Button, Field, Modal, Pagination, SegmentedToggle, Tabs, Tooltip } from '@amykapernick/react';

const ReactDemo = () => {
	const [open, setOpen] = useState(false);
	const [active, setActive] = useState(`one`);
	const [size, setSize] = useState<`day` | `week`>(`day`);
	const [page, setPage] = useState(1);
	return (
		<>
			<h3>React</h3>
			<Tabs label="React tabs" tabs={[{ id: `one`, label: `Details` }, { id: `two`, label: `History` }]} active={active} onChange={setActive} panel={(id) => <p>{id === `one` ? `Details panel` : `History panel`}</p>} />
			<div className="docs_row">
				<Button onClick={() => setOpen(true)}>Open React modal</Button>
				<Tooltip label="Saves straight away">{(id) => <Button variant="secondary" aria-describedby={id}>React tooltip</Button>}</Tooltip>
			</div>
			<div className="docs_row"><SegmentedToggle legend="React view" options={[{ value: `day`, label: `Day` }, { value: `week`, label: `Week` }]} value={size} onChange={setSize} /></div>
			<Field label="React name" help="As it appears on the invite" error="Enter a name">{(control) => <input {...control} />}</Field>
			<Pagination label="React pages" page={page} total={20} onChange={setPage} />
			<Modal open={open} onOpenChange={setOpen} title="React modal"><p>Escape, Close and the backdrop all close this.</p></Modal>
		</>
	);
};

export default ReactDemo;
