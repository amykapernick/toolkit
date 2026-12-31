<script lang="ts">
	import { enhance } from '$app/forms';
	import { page } from '$app/state';
	import { Button, CopyButton, Field, Notice } from '@amykapernick/svelte';
	import styles from '../fonts.module.css';

	const { data, form } = $props();
	const { font } = $derived(data);
	let sample = $state(`The quick brown fox jumps over the lazy dog`);
</script>

<svelte:head><title>{font.family} · Library</title></svelte:head>

<h1>{font.family}</h1>
<p>
	{font.category}
	{#if font.source}From <a href={font.source.url}>{font.source.title}</a>, licence:
		{#if font.source.licenceUrl}<a href={font.source.licenceUrl}>{font.source.licence}</a>{:else}{font.source.licence}{/if}.
	{/if}
	{data.installed ? `Installed on this computer.` : `Not installed on this computer.`}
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

<form
	method="POST"
	class="toolbar"
	use:enhance
>
	{#if data.installed}
		<Button
			type="submit"
			formaction="?/install"
			variant="secondary"
		>
			Install again
		</Button>
		<Button
			type="submit"
			formaction="?/uninstall"
			variant="secondary"
		>
			Uninstall
		</Button>
	{:else}
		<Button
			type="submit"
			formaction="?/install"
		>
			Install on this computer
		</Button>
	{/if}
</form>

<Field label="Sample text">
	{#snippet children(control)}<input
			{...control}
			bind:value={sample}
		/>{/snippet}
</Field>

<h2>Weights and files</h2>
<table class={styles.table}>
	<thead>
		<tr>
			<th scope="col">Weight</th>
			<th scope="col">Sample</th>
			<th scope="col">Download</th>
		</tr>
	</thead>
	<tbody>
		{#each font.variants as variant (variant.file)}
			<tr>
				<th scope="row">{variant.weight}{variant.style === `italic` ? ` italic` : ``}</th>
				<td>
					<span
						class={styles.sample}
						style:font-family="'{font.family}', system-ui"
						style:font-weight={variant.weight}
						style:font-style={variant.style}
					>
						{sample}
					</span>
				</td>
				<td>
					{#each variant.formats as format, index (format)}{index ? `, ` : ``}<a
							href="/fonts/file/{font.id}/{variant.file}.{format}?download"
							download
						>
							{format.toUpperCase()}<span class="sr-only"> of {variant.weight} {variant.style}</span>
						</a>{/each}
				</td>
			</tr>
		{/each}
	</tbody>
</table>

<h2>Used by</h2>
{#if data.usage.length}
	<ul>
		{#each data.usage as use (use.ref + use.role)}<li><a href="/{use.ref}">{use.name}</a>, for {use.role}</li>{/each}
	</ul>
{:else}
	<p>Nothing yet.</p>
{/if}
<form
	method="POST"
	action="?/role"
	class="toolbar"
	use:enhance
>
	<Field label="Use it for">
		{#snippet children(control)}
			<select
				{...control}
				name="for"
				required
			>
				{#each page.data.owners as owner (owner.ref)}<option value={owner.ref}>{owner.name} ({owner.kind})</option>{/each}
			</select>
		{/snippet}
	</Field>
	<Field
		label="Role"
		help="A flavour’s are main, heading, display and code"
	>
		{#snippet children(control)}<input
				{...control}
				name="role"
				list="font-roles"
				pattern="[a-z][a-z0-9\-]*"
				required
			/>{/snippet}
	</Field>
	<datalist id="font-roles">
		{#each page.data.fontRoles as role (role)}<option value={role}></option>{/each}
	</datalist>
	<Button type="submit">Use {font.family}</Button>
</form>

<h2>CSS</h2>
<p>
	For a site that serves the WOFF2 files from <code>/fonts/{font.id}/</code>. A brand or project synced to a
	folder gets these files and a <code>fonts.css</code> written for it.
</p>
<pre><code>{data.css}</code></pre>
<CopyButton text={data.css} />

<details>
	<summary>Delete</summary>
	<form
		method="POST"
		action="?/delete"
	>
		<p>This takes {font.family} out of the library on every computer. It stays installed where it is.</p>
		<Button
			type="submit"
			variant="secondary"
			tone="danger"
		>
			Delete {font.family}
		</Button>
	</form>
</details>
