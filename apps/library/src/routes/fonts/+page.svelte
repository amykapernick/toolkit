<script lang="ts">
	import { enhance } from '$app/forms';
	import { Button, Field, Notice } from '@amykapernick/svelte';
	import styles from './fonts.module.css';

	const { data, form } = $props();
	let sample = $state(`The quick brown fox jumps over the lazy dog`);

	// Search results are previewed straight from Fontsource's CDN, before they're in the library
	function preview(node: HTMLElement, { id, weight }: { id: string; weight: number }) {
		const face = new FontFace(
			`preview-${id}`,
			`url(https://cdn.jsdelivr.net/fontsource/fonts/${id}@latest/latin-${weight}-normal.woff2)`
		);
		face.load()
			.then((loaded) => {
				document.fonts.add(loaded);
				node.style.fontFamily = `preview-${id}, system-ui`;
			})
			.catch(() => {});
	}

	const defaultWeights = (weights: number[]) => {
		const usual = weights.filter((weight) => weight === 400 || weight === 700);
		return usual.length ? usual : weights.slice(0, 1);
	};
</script>

<svelte:head><title>Fonts · Library</title></svelte:head>

<h1>Fonts</h1>
<p>
	Fonts in the library have a TTF or OTF for installing and a WOFF2 for websites. Give one to a flavour, brand
	or project from its page, or from the font’s own page.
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
		{form.message}
	</Notice>{/if}

<Field label="Sample text">
	{#snippet children(control)}<input
			{...control}
			bind:value={sample}
		/>{/snippet}
</Field>

<h2>In the library</h2>
{#if data.fonts.length}
	<form
		method="POST"
		id="fonts"
		use:enhance
	>
		<table class={styles.table}>
			<thead>
				<tr>
					<th scope="col"><span class="sr-only">Select</span></th>
					<th scope="col">Font</th>
					<th scope="col">Weights</th>
					<th scope="col">Used by</th>
					<th scope="col">On this computer</th>
				</tr>
			</thead>
			<tbody>
				{#each data.fonts as font (font.id)}
					<tr>
						<td>
							<label>
								<input
									type="checkbox"
									name="ids"
									value={font.id}
								/>
								<span class="sr-only">Select {font.family}</span>
							</label>
						</td>
						<td>
							<a href="/fonts/{font.id}">{font.family}</a>
							<span
								class={styles.sample}
								style:font-family="'{font.family}', system-ui"
							>
								{sample}
							</span>
						</td>
						<td>
							{font.variants
								.map((variant) => `${variant.weight}${variant.style === `italic` ? ` italic` : ``}`)
								.join(`, `)}
						</td>
						<td>
							{#each data.usage[font.id] ?? [] as use, index (use.ref + use.role)}{index ? `, ` : ``}<a
									href="/{use.ref}">{use.name}</a> ({use.role}){/each}
						</td>
						<td>{font.installed ? `Installed` : `No`}</td>
					</tr>
				{/each}
			</tbody>
		</table>
		<p class="toolbar">
			<Button
				type="submit"
				formaction="?/install"
			>
				Install the selected fonts
			</Button>
			<Button
				type="submit"
				variant="secondary"
				formaction="?/uninstall"
			>
				Uninstall them
			</Button>
		</p>
	</form>
{:else}
	<p>None yet. Search Google Fonts below, or add your own files.</p>
{/if}

<h2>Add from Google Fonts</h2>
<p>
	Searches <a href="https://fontsource.org">Fontsource</a>, which has every Google font and some others. Each
	weight comes in its main subset, usually latin. Check the licence before using a font.
</p>
<form
	method="GET"
	role="search"
	class="toolbar"
>
	<Field label="Font name">
		{#snippet children(control)}<input
				{...control}
				type="search"
				name="q"
				value={data.q}
			/>{/snippet}
	</Field>
	<Field label="Kind">
		{#snippet children(control)}
			<select
				{...control}
				name="category"
				value={data.category}
			>
				<option value="">Any</option>
				{#each data.categories.length ? data.categories : [`sans-serif`, `serif`, `display`, `handwriting`, `monospace`] as category (category)}
					<option value={category}>{category}</option>
				{/each}
			</select>
		{/snippet}
	</Field>
	<Button type="submit">Search</Button>
</form>

{#if data.searchError}<Notice tone="error">{data.searchError}</Notice>{/if}
{#if data.q || data.category}
	<p><output>{data.total} {data.total === 1 ? `font` : `fonts`}{data.total > data.results.length ? `, showing ${data.results.length}` : ``}</output></p>
{/if}
<ul class={styles.results}>
	{#each data.results as result (result.id)}
		<li class={styles.result}>
			<h3>{result.family} <span class={styles.muted}>{result.category}</span></h3>
			<p
				class={styles.sample}
				use:preview={{ id: result.id, weight: result.weights.includes(400) ? 400 : result.weights[0] }}
			>
				{sample}
			</p>
			{#if result.added}
				<p>In the library already. <a href="/fonts/{result.id}">Open it</a></p>
			{:else}
				<form
					method="POST"
					action="?/add"
					use:enhance
				>
					<input
						type="hidden"
						name="id"
						value={result.id}
					/>
					<fieldset class={styles.choices}>
						<legend>Weights</legend>
						{#each result.weights as weight (weight)}
							<label><input
									type="checkbox"
									name="weights"
									value={weight}
									checked={defaultWeights(result.weights).includes(weight)}
								/> {weight}</label>
						{/each}
					</fieldset>
					<fieldset class={styles.choices}>
						<legend>Styles</legend>
						{#each result.styles as style (style)}
							<label><input
									type="checkbox"
									name="styles"
									value={style}
									checked={style === `normal`}
								/> {style}</label>
						{/each}
					</fieldset>
					<Button
						type="submit"
						variant="secondary"
					>
						Add {result.family}
					</Button>
				</form>
			{/if}
		</li>
	{/each}
</ul>

<h2>Add font files</h2>
<form
	method="POST"
	action="?/upload"
	enctype="multipart/form-data"
	use:enhance
>
	<Field
		label="Font files"
		help="TTF, OTF, WOFF or WOFF2, one family at a time. The weight and style are read from each file, and whichever format is missing is made"
	>
		{#snippet children(control)}<input
				{...control}
				type="file"
				name="files"
				accept=".ttf,.otf,.woff,.woff2"
				multiple
				required
			/>{/snippet}
	</Field>
	<Field
		label="Family name"
		help="Leave it empty to use the name in the files"
	>
		{#snippet children(control)}<input
				{...control}
				name="family"
			/>{/snippet}
	</Field>
	<Button type="submit">Add files</Button>
</form>
