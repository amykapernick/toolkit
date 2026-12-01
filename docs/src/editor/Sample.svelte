<script>
	// The real components, so a preview can't drift from them
	import Picture from '@amykapernick/images/svelte';
	import { Button, Card, EmptyState, ExternalLink, Field, Modal, Notice, PageTitle, Pagination, Pill, SegmentedToggle, Skeleton, Tabs, Tooltip } from '@amykapernick/svelte';
	import { editor } from './state.svelte.js';

	const { component, variant, label } = $props();
	const id = $props.id();
	const tone = $derived(['success', 'warning', 'danger'].includes(variant) ? variant : undefined);
	let tab = $state('one');
	let option = $state('day');
	let page = $state(2);
	let open = $state(false);
</script>

{#if component === 'basics'}<h4>Heading</h4><p>Body text with <a href="#components-basics">a link</a>.</p><p class="tk-field_help">Quieter text</p>
{:else if component === 'content'}
	{#if variant === 'headings'}<h1>Heading 1</h1><h2>Heading 2</h2><h3>Heading 3</h3><h4>Heading 4</h4><h5>Heading 5</h5><p>Text after a heading.</p>
	{:else if variant === 'figure'}<figure>{#if editor.picture}<Picture image={editor.picture} sizes="20rem" alt="Teal hills under a pink and orange sky" />{/if}<figcaption>Hills at sunset</figcaption></figure>
	{:else if variant === 'other HTML'}
		<dl><dt>Venue</dt><dd>The garden</dd><dt>Starts</dt><dd>3pm</dd></dl>
		<p>Press <kbd>Ctrl</kbd> + <kbd>K</kbd> to find a <mark>match</mark>. <small>Small print</small></p>
		<hr />
		<details><summary>More</summary><p>Hidden until it’s opened.</p></details>
		<p><label for="{id}-progress">Printed</label> <progress id="{id}-progress" value="60" max="100">60%</progress></p>
	{:else}
		<!-- eslint-disable-next-line svelte/no-at-html-tags -- our own content.md -->
		{@html editor.content[variant] ?? ''}
	{/if}
{:else if component === 'button'}<Button {tone} variant={['secondary', 'text'].includes(variant) ? variant : 'primary'} disabled={variant === 'disabled'}>Save</Button>
{:else if component === 'card'}<Card {variant}><h4>Gift list</h4><p>Three things left.</p></Card>
{:else if component === 'empty-state'}<EmptyState title="No gifts yet" level={4} message="Add the first one."><Button>Add a gift</Button></EmptyState>
{:else if component === 'external-link'}<p>Read <ExternalLink href="https://developer.mozilla.org/">the guide</ExternalLink>.</p>
{:else if component === 'field'}
	{#if variant === 'checkbox'}<div class="tk-check"><input type="checkbox" id="{id}-check" checked aria-describedby="{id}-help" /><label for="{id}-check">Coming to dinner</label><span class="tk-field_help" id="{id}-help">Vegetarian is fine</span></div>
	{:else}
		<Field label="Name" help="As it appears on the invite" error={variant === 'error' ? 'Enter a name' : null}>
			{#snippet children(control)}
				{#if variant === 'select'}<select {...control}><option>Alex</option><option>Sam</option></select>
				{:else if variant === 'textarea'}<textarea {...control} placeholder="Alex and Sam"></textarea>
				{:else}<input {...control} placeholder="Alex" />
				{/if}
			{/snippet}
		</Field>
	{/if}
{:else if component === 'modal'}
	<div class="tk-modal" style="width: auto">
		<div class="tk-modal_head"><h4>Delete gift</h4><Button variant="secondary" onclick={() => (open = true)}>Open it</Button></div>
		<p>This can’t be undone.</p>
		<div class="tk-modal_actions"><Button tone="danger">Delete</Button></div>
	</div>
	<Modal title="Delete gift" bind:open><p>This can’t be undone.</p>{#snippet actions()}<Button tone="danger" onclick={() => (open = false)}>Delete</Button>{/snippet}</Modal>
{:else if component === 'notice'}<Notice tone={variant}><strong>Note</strong> RSVPs close in May.</Notice>
{:else if component === 'page-title'}<PageTitle title="Gifts"><Button>Add a gift</Button></PageTitle>
{:else if component === 'pagination'}<Pagination label="Pages, {label}" {page} total={20} onchange={(next) => (page = next)} />
{:else if component === 'picture'}{#if editor.picture}<Picture image={editor.picture} sizes="20rem" alt="Teal hills under a pink and orange sky" />{/if}
{:else if component === 'pill'}<Pill colour={variant === 'outline' ? 'primary' : variant} outline={variant === 'outline'}>In stock</Pill>
{:else if component === 'segmented'}<SegmentedToggle legend="View" options={[{ value: 'day', label: 'Day' }, { value: 'week', label: 'Week' }]} bind:value={option} />
{:else if component === 'skeleton'}<Skeleton />
{:else if component === 'table'}<div class="tk-table"><table><caption>Filament prices</caption><thead><tr><th scope="col">Filament</th><th scope="col" data-numeric>Cost</th></tr></thead><tbody><tr><td>PLA</td><td data-numeric>$24.00</td></tr><tr><td>PETG</td><td data-numeric>$31.50</td></tr></tbody></table></div>
{:else if component === 'tabs'}<Tabs label="Gift" tabs={[{ id: 'one', label: 'Details' }, { id: 'two', label: 'History' }]} bind:active={tab}>{#snippet panel(id)}<p>{id === 'one' ? 'Details' : 'History'}</p>{/snippet}</Tabs>
{:else if component === 'tooltip'}<Tooltip label="Saves straight away">{#snippet children(tip)}<Button variant="secondary" aria-describedby={tip}>Save</Button>{/snippet}</Tooltip>
{/if}
