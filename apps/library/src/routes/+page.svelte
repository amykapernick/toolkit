<script lang="ts">
	import { enhance } from '$app/forms';
	import { goto } from '$app/navigation';
	import { Button, ChoicePills, Field, Notice, Pagination } from '@amykapernick/svelte';
	import { iconStyles } from '#lib/iconStyle.ts';
	import IconDetails from '#lib/components/IconDetails/index.svelte';
	import IconGrid from '#lib/components/IconGrid/index.svelte';
	import type { Icon } from '#lib/types.ts';

	const { data, form } = $props();
	let chosen: Icon | null = $state(null);
	let open = $state(false);
	// Keeps the open icon current after its tags change
	const current = $derived(
		chosen && (data.icons.find((icon) => icon.id === chosen?.id) ?? chosen)
	);

	let filters: HTMLFormElement | undefined = $state();

	const toPage = (page: number) =>
		goto(
			`?${new URLSearchParams([
				[`q`, data.q],
				[`set`, data.set],
				...data.styles.map((style) => [`style`, style]),
				[`page`, String(page)],
				...(data.choosing.for ? Object.entries(data.choosing) : []),
			])}`
		);
	const choosingFor = $derived(
		data.owners.find((owner) => owner.ref === data.choosing.for)
	);
</script>

<svelte:head><title>{data.set || `All icons`} · Library</title></svelte:head>

<h1>{data.set || `All icons`}</h1>

{#if choosingFor}<Notice tone="info">
		Choosing {data.choosing.role ? `the ${data.choosing.role} icon` : `an icon`} for
		<a href="/{choosingFor.ref}">{choosingFor.name}</a>. Open an icon, then use it.
	</Notice>{/if}

<form
	method="GET"
	role="search"
	bind:this={filters}
>
	<ChoicePills
		legend="Styles"
		name="style"
		multiple
		value={data.styles}
		options={Object.entries(iconStyles).map(([value, label]) => ({
			value,
			label,
			count: data.styleCounts[value] ?? 0,
		}))}
		onchange={() => filters?.requestSubmit()}
	/>
	<div class="toolbar">
		{#if data.choosing.for}
			<input
				type="hidden"
				name="for"
				value={data.choosing.for}
			/>
			<input
				type="hidden"
				name="role"
				value={data.choosing.role}
			/>
		{/if}
		<Field label="Search by name or tag">
			{#snippet children(control)}<input
					{...control}
					type="search"
					name="q"
					value={data.q}
				/>{/snippet}
		</Field>
		<Field label="Set">
			{#snippet children(control)}
				<select
					{...control}
					name="set"
					value={data.set}
				>
					<option value="">All sets</option>
					{#each data.sets as set (set.name)}<option value={set.name}>
							{set.name}
						</option>{/each}
				</select>
			{/snippet}
		</Field>
		<Button type="submit">Search</Button>
	</div>
</form>

{#if data.scan.scanning}<Notice tone="info">
		Looking for new icons in the library folder. Found {data.scan.count} so far: reload to see more.
	</Notice>{/if}

<p>
	<output>
		{data.total}
		{data.total === 1 ? `icon` : `icons`}{data.pages > 1
			? `, page ${data.page} of ${data.pages}`
			: ``}
	</output>
</p>

{#if form?.error}<Notice
		tone="error"
		live
	>
		{form.error}
	</Notice>{/if}
{#if form?.message}<Notice
		tone="success"
		live
	>
		{form.message}{#if form.saved}. <a href="/{form.saved}">Back to it</a>{/if}
	</Notice>{/if}
{#if form?.syncErrors}<Notice
		tone="warning"
		live
	>
		Couldn’t sync {form.syncErrors.join(`; `)}
	</Notice>{/if}

<form
	id="bulk"
	method="POST"
	action="?/collect"
	class="toolbar"
	use:enhance
>
	<Field
		label="Add the selected icons to"
		help="Pick a collection or type a new name"
	>
		{#snippet children(control)}<input
				{...control}
				name="collection"
				list="collection-names"
				required
			/>{/snippet}
	</Field>
	<datalist id="collection-names">
		{#each Object.values(data.collections) as collection (collection.name)}<option
				value={collection.name}
			></option>{/each}
	</datalist>
	<Button
		type="submit"
		variant="secondary"
	>
		Add to collection
	</Button>
</form>

{#if data.total}
	<IconGrid
		icons={data.icons}
		form="bulk"
		onopen={(icon) => ((chosen = icon), (open = true))}
	/>
{:else if data.sets.length}
	<p>No icons match. Try fewer words, or all sets.</p>
{:else}
	<p>The library is empty. <a href="/import">Import some icons</a>.</p>
{/if}

<Pagination
	label="Pages of icons"
	page={data.page}
	total={data.pages}
	onchange={toPage}
/>

<IconDetails
	icon={current}
	bind:open
	collections={data.collections}
	sources={data.sources}
/>
