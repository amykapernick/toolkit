<script>
	// The real components, so a preview can't drift from them
	import { Button, Card, Field, Notice, Pill, SegmentedToggle, Tabs } from '@amykapernick/svelte';

	const { component, variant } = $props();
	const tone = $derived(['success', 'warning', 'danger'].includes(variant) ? variant : undefined);
	let tab = $state('one');
	let option = $state('day');
</script>

{#if component === 'button'}<Button {tone} variant={variant === 'secondary' ? 'secondary' : 'primary'}>Save</Button>
{:else if component === 'card'}<Card {variant}><h4>Gift list</h4><p>Three things left.</p></Card>
{:else if component === 'field'}<Field label="Name" help="As it appears on the invite" error="Enter a name">{#snippet children(control)}<input {...control} />{/snippet}</Field>
{:else if component === 'modal'}<div class="tk-modal"><h4>Delete gift</h4><p>This can’t be undone.</p></div>
{:else if component === 'notice'}<Notice tone={variant}><strong>Note</strong> RSVPs close in May.</Notice>
{:else if component === 'pill'}<Pill>In stock</Pill>
{:else if component === 'tabs'}<Tabs label="Gift" tabs={[{ id: 'one', label: 'Details' }, { id: 'two', label: 'History' }]} bind:active={tab}>{#snippet panel(id)}<p>{id === 'one' ? 'Details' : 'History'}</p>{/snippet}</Tabs>
{:else if component === 'segmented'}<SegmentedToggle legend="View" options={[{ value: 'day', label: 'Day' }, { value: 'week', label: 'Week' }]} bind:value={option} />
{:else if component === 'table'}<div class="tk-table"><table><thead><tr><th scope="col">Filament</th></tr></thead><tbody><tr><td>PLA</td></tr><tr><td>PETG</td></tr></tbody></table></div>
{:else}<h4>Heading</h4><p>Body text with <a href="#components-basics">a link</a>.</p><p class="tk-field_help">Quieter text</p>
{/if}
