<script>
	// The real components, so a preview can't drift from them
	import Picture from '@amykapernick/images/svelte';
	import { Autocomplete, Avatar, Breadcrumbs, Button, Card, CardGrid, Checkbox, ChoicePills, ColourSelect, ConfirmDialog, CopyButton, DateField, DefinitionList, Details, Drawer, EmptyState, ErrorSummary, ExternalLink, Field, FileField, HoverCard, LinkCard, Menu, Modal, Notice, PageTitle, Pagination, Pill, PinField, Progress, RadioGroup, SearchField, SegmentedToggle, SiteFooter, SiteHeader, Skeleton, SkipLink, Slider, Spinner, StatusMessage, Steps, Switch, Table, Tabs, ThemeSwitcher, Tooltip, Tree } from '@amykapernick/svelte';
	import { editor } from './state.svelte.js';

	const { component, variant, label } = $props();
	const id = $props.id();
	const tone = $derived(['success', 'warning', 'danger'].includes(variant) ? variant : undefined);
	let tab = $state('one');
	let option = $state('day');
	let page = $state(2);
	let open = $state(false);
	let gone = $state(false);

	const here = $derived(`#components-${component}`);
	const links = $derived([{ href: here, label: 'Gifts' }, { href: '#components-basics', label: 'Guests' }, { href: '#components-content', label: 'The day' }]);
	const people = [{ value: 'alex', label: 'Alex', count: 3 }, { value: 'sam', label: 'Sam', count: 5 }, { value: 'jo', label: 'Jo' }];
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
	{#if variant === 'checkbox'}<Checkbox label="Coming to dinner" help="Vegetarian is fine" checked />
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
{:else if component === 'table'}<Table caption="Filament prices" columns={[{ key: 'name', label: 'Filament', sortable: true }, { key: 'cost', label: 'Cost', numeric: true, sortable: true }]} rows={[{ name: 'PLA', cost: '$24.00' }, { name: 'PETG', cost: '$31.50' }, { name: 'TPU', cost: '$42.00' }]} />
{:else if component === 'tabs'}<Tabs label="Gift" tabs={[{ id: 'one', label: 'Details' }, { id: 'two', label: 'History' }]} bind:active={tab}>{#snippet panel(id)}<p>{id === 'one' ? 'Details' : 'History'}</p>{/snippet}</Tabs>
{:else if component === 'tooltip'}<Tooltip label="Saves straight away">{#snippet children(tip)}<Button variant="secondary" aria-describedby={tip}>Save</Button>{/snippet}</Tooltip>
{:else if component === 'autocomplete'}<Autocomplete label="Suburb" help="Start typing" options={['Fremantle', 'Perth', 'Subiaco']} />
{:else if component === 'avatar'}<Avatar name="Alex Lee" />
{:else if component === 'breadcrumbs'}<Breadcrumbs label="Breadcrumbs, {label}" items={[...links.slice(1), links[0]]} />
{:else if component === 'card-grid'}<CardGrid><Card tag="li"><h4>One</h4></Card><Card tag="li"><h4>Two</h4></Card></CardGrid>
{:else if component === 'choice-pills'}<ChoicePills legend="Who’s coming" options={people} value={variant === 'several' ? ['alex', 'jo'] : ['alex']} multiple={variant === 'several'} />
{:else if component === 'colour-select'}<ColourSelect label="Colour" colours={['green', 'navy', 'orange', 'pink', 'teal']} value="teal" />
{:else if component === 'confirm-dialog'}<Button tone="danger" onclick={() => (open = true)}>Delete gift</Button><ConfirmDialog title="Delete gift?" bind:open onconfirm={() => {}}><p>This can’t be undone.</p></ConfirmDialog>
{:else if component === 'copy-button'}<CopyButton text="https://example.com" label="Copy link" />
{:else if component === 'date-field'}<DateField label={variant === 'time' ? 'Start time' : 'Date'} type={variant} />
{:else if component === 'definition-list'}<DefinitionList {variant} items={[{ term: 'Guests', value: 80 }, { term: 'Replied', value: 64 }]} />
{:else if component === 'details'}<Details summary="Parking" name={id} open><p>On the street.</p></Details><Details summary="Food" name={id}><p>Vegetarian is fine.</p></Details>
{:else if component === 'drawer'}<Button variant="secondary" onclick={() => (open = true)}>Open it</Button><Drawer title="Filters" side={variant} bind:open><p>On the {variant}.</p></Drawer>
{:else if component === 'error-summary'}<ErrorSummary level={4} focus={false} errors={[{ id: `${id}-name`, message: 'Enter a name' }]} /><Field id="{id}-name" label="Name" error="Enter a name">{#snippet children(control)}<input {...control} />{/snippet}</Field>
{:else if component === 'file-field'}<FileField label="Photos" accept="image/*" multiple />
{:else if component === 'hover-card'}<HoverCard>{#snippet card()}Coming to dinner. <a href={here}>See their reply</a>{/snippet}<a href={here}>Alex Lee</a></HoverCard>
{:else if component === 'link-card'}<LinkCard href={here} title="Gift list" level={4} current={variant === 'current'}><p>Three things left.</p></LinkCard>
{:else if component === 'menu'}<Menu label="More" items={[{ label: 'Edit', onclick: () => {} }, { label: 'See history', href: here }]} />
{:else if component === 'pin-field'}<PinField label="PIN" help="4 numbers" />
{:else if component === 'progress'}<Progress label="Printed" value={3} max={5} {variant} text={variant === 'circle' ? '3 of 5' : undefined} />
{:else if component === 'radio-group'}<RadioGroup legend="Dinner" options={[{ value: 'veg', label: 'Vegetarian' }, { value: 'fish', label: 'Fish', help: 'Barramundi' }]} value="veg" />
{:else if component === 'search-field'}<SearchField onsearch={() => {}} value={variant === 'results' ? 'gift' : ''} results={variant === 'results' ? [{ href: here, label: 'Gift list', detail: 'Page' }, { href: '#components-basics', label: 'Gift tags', detail: 'Model' }] : undefined} />
{:else if component === 'site-footer'}<SiteFooter label="Footer, {label}" {links}><p>Made in Perth</p></SiteFooter>
{:else if component === 'site-header'}<SiteHeader name="Wedding" label="Main, {label}" href={here} {links} current={here} />
{:else if component === 'skip-link'}<SkipLink />
{:else if component === 'slider'}<Slider label="Amount" value={40} unit="%" />
{:else if component === 'spinner'}{#if variant === 'spinner'}<Spinner />{:else}<Button busy>Saving</Button>{/if}
{:else if component === 'status-message'}<StatusMessage message={gone ? null : 'Your changes are saved.'} tone={variant === 'toast' ? 'info' : variant} toast={variant === 'toast'} ondismiss={() => (gone = true)} />
{:else if component === 'steps'}<Steps steps={['Details', 'Guests', 'Confirm']} current={1} />
{:else if component === 'switch'}<Switch label="Reminders" checked /><Switch label="Emails" help="Once a week" />
{:else if component === 'theme-switcher'}<ThemeSwitcher />
{:else if component === 'tree'}<Tree items={[{ label: 'House', open: true, children: [{ label: 'Kitchen', href: here }, { label: 'Laundry', href: '#components-basics' }] }, { label: 'Garden' }]} />
{/if}
