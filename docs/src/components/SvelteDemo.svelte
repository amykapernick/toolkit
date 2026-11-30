<script lang="ts">
	import { Button, Field, Modal, Pagination, SegmentedToggle, Tabs, Tooltip } from '@amykapernick/svelte';

	let open = $state(false);
	let active = $state('one');
	let size = $state<'day' | 'week'>('day');
	let page = $state(1);
</script>

<h3>Svelte</h3>
<Tabs label="Svelte tabs" tabs={[{ id: 'one', label: 'Details' }, { id: 'two', label: 'History' }]} bind:active>
	{#snippet panel(id)}<p>{id === 'one' ? 'Details panel' : 'History panel'}</p>{/snippet}
</Tabs>
<div class="docs_row">
	<Button onclick={() => (open = true)}>Open Svelte modal</Button>
	<Tooltip label="Saves straight away">{#snippet children(id)}<Button variant="secondary" aria-describedby={id}>Svelte tooltip</Button>{/snippet}</Tooltip>
</div>
<div class="docs_row"><SegmentedToggle legend="Svelte view" options={[{ value: 'day', label: 'Day' }, { value: 'week', label: 'Week' }]} bind:value={size} /></div>
<Field label="Svelte name" help="As it appears on the invite" error="Enter a name">{#snippet children(control)}<input {...control} />{/snippet}</Field>
<Pagination label="Svelte pages" {page} total={20} onchange={(next) => (page = next)} />
<Modal bind:open title="Svelte modal"><p>Escape, Close and the backdrop all close this.</p></Modal>
