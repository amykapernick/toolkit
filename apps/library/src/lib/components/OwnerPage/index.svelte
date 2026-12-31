<script lang="ts">
	// A flavour's, brand's or project's icons and fonts: one for each role, its collections, and every
	// icon it uses in one grid
	import { enhance } from '$app/forms';
	import { page } from '$app/state';
	import { Button, Field, Notice } from '@amykapernick/svelte';
	import IconDetails from '#lib/components/IconDetails/index.svelte';
	import IconGrid from '#lib/components/IconGrid/index.svelte';
	import type { Icon } from '#lib/types.ts';
	import styles from './index.module.css';

	type Font = { role: string; family: string; stack: string; id: string; inToolkit: boolean };
	type Owner = {
		ref: string;
		name: string;
		kind: string;
		parent: string | null;
		roles: { role: string; id: string; inherited: boolean; icon: Icon | null }[];
		fonts: Font[];
		collections: { slug: string; name: string; count: number }[];
		everyIcon: Icon[];
		suggestedRoles: string[];
		libraryFonts: { id: string; family: string }[];
		otherFonts?: { id: string; family: string }[];
		style?: { colour?: string; stroke?: string | number | null; size?: string | number | null };
		format?: string;
	};
	const { owner, form }: { owner: Owner; form: Record<string, unknown> | null } = $props();

	const flavour = $derived(owner.kind === `flavour`);
	const folder = $derived(page.data.links[owner.ref] ?? ``);
	let chosen: Icon | null = $state(null);
	let open = $state(false);
	const keep =
		() =>
		async ({ update }: { update: (options: { reset: boolean }) => Promise<void> }) =>
			update({ reset: false });
</script>

<svelte:head><title>{owner.name} · Library</title></svelte:head>

<h1>{owner.name}</h1>
<p>
	{#if flavour}
		A toolkit flavour{#if owner.parent}, built on
			<a href="/flavour/{owner.parent}">{owner.parent}</a>, so it uses its icons and fonts unless it picks its
			own{/if}. Its choices are saved in the toolkit’s <code>flavours.json</code>, which is public: only the
		icons’ names go there, never the files.
	{:else}
		A {owner.kind}, kept in the library folder.
		{#if folder}Its icons and fonts sync to <code>{folder}</code> on this computer whenever they change.{:else}Not
			synced to a folder on this computer.{/if}
	{/if}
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
{#if Array.isArray(form?.syncErrors)}<Notice
		tone="warning"
		live
	>
		Couldn’t sync {form.syncErrors.join(`; `)}
	</Notice>{/if}

<h2>Icons for each role</h2>
{#if owner.roles.length}
	<table class={styles.table}>
		<thead>
			<tr>
				<th scope="col">Role</th>
				<th scope="col">Icon</th>
				<th scope="col"><span class="sr-only">Change</span></th>
			</tr>
		</thead>
		<tbody>
			{#each owner.roles as { role, id, inherited, icon } (role)}
				<tr>
					<th scope="row">{role}</th>
					<td>
						<span class={styles.icon}>
							{#if icon}<span
									class={styles.preview}
									aria-hidden="true"
								>
									<!-- eslint-disable-next-line svelte/no-at-html-tags -- SVGO takes scripts out of icons on import -->
									{@html icon.svg}
								</span>{/if}
							<span>
								{id}
								{#if !icon}<strong>, missing from the library</strong>{/if}
								{#if inherited}<br /><span class={styles.muted}>From {owner.parent}</span>{/if}
							</span>
						</span>
					</td>
					<td class={styles.actions}>
						<a href="/?{new URLSearchParams({ for: owner.ref, role })}">
							Choose<span class="sr-only"> the {role} icon</span>
						</a>
						{#if !inherited}
							<form
								method="POST"
								action="?/icon"
								use:enhance
							>
								<input
									type="hidden"
									name="role"
									value={role}
								/>
								<Button
									type="submit"
									variant="secondary"
								>
									{flavour && owner.parent ? `Use ${owner.parent}’s` : `Remove`}<span class="sr-only">
										{role} icon</span>
								</Button>
							</form>
						{/if}
					</td>
				</tr>
			{/each}
		</tbody>
	</table>
{:else}
	<p>No roles have icons yet.</p>
{/if}

<form
	method="GET"
	action="/"
	class="toolbar"
>
	<input
		type="hidden"
		name="for"
		value={owner.ref}
	/>
	<Field
		label="Give another role an icon"
		help="Pick one or type a new role, like cart"
	>
		{#snippet children(control)}<input
				{...control}
				name="role"
				list="icon-roles"
				pattern="[a-z][a-z0-9\-]*"
				required
			/>{/snippet}
	</Field>
	<datalist id="icon-roles">
		{#each owner.suggestedRoles as role (role)}<option value={role}></option>{/each}
	</datalist>
	<Button type="submit">Choose an icon</Button>
</form>

<h2>Fonts</h2>
{#if flavour}
	<p>
		A flavour’s fonts are CSS font stacks. Choosing a font here puts it first and keeps the fallbacks. You can
		also change them in the toolkit’s flavour editor.
	</p>
{/if}
{#if owner.fonts.length}
	<table class={styles.table}>
		<thead>
			<tr>
				<th scope="col">Role</th>
				<th scope="col">Font</th>
				<th scope="col">Change</th>
			</tr>
		</thead>
		<tbody>
			{#each owner.fonts as font (font.role)}
				<tr>
					<th scope="row">{font.role}</th>
					<td>
						{#if font.family}
							<span
								class={styles.sample}
								style:font-family="'{font.family}', system-ui"
							>
								{font.family}
							</span>
							{#if font.id}<a href="/fonts/{font.id}">
									In the library<span class="sr-only">: {font.family}</span>
								</a>{:else}<span class={styles.muted}>Not in the library</span>{/if}
							{#if flavour && !font.inToolkit}<br /><span class={styles.muted}>
									The toolkit doesn’t load it: add it to <code>families</code> in tokens’
									<code>fonts.js</code>, or load it in the project</span>{/if}
							{#if font.stack}<br /><code class={styles.muted}>{font.stack}</code>{/if}
						{:else}
							<span class={styles.muted}>None</span>
						{/if}
					</td>
					<td>
						<form
							method="POST"
							action="?/font"
							class={styles.change}
							use:enhance={keep}
						>
							<input
								type="hidden"
								name="role"
								value={font.role}
							/>
							<label>
								<span class="sr-only">Font for {font.role}</span>
								<select
									name="font"
									value={font.id}
								>
									<option value="">{flavour ? `As ${owner.parent ?? `it is`}` : `None`}</option>
									{#each owner.libraryFonts as option (option.id)}<option value={option.id}>
											{option.family}
										</option>{/each}
								</select>
							</label>
							<Button
								type="submit"
								variant="secondary"
							>
								Save<span class="sr-only"> {font.role} font</span>
							</Button>
						</form>
					</td>
				</tr>
			{/each}
		</tbody>
	</table>
{/if}
{#if !flavour}
	<form
		method="POST"
		action="?/font"
		class="toolbar"
		use:enhance
	>
		<Field
			label="Give a role a font"
			help="main, heading, display, code, or your own"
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
		<Field label="Font">
			{#snippet children(control)}
				<select
					{...control}
					name="font"
					required
				>
					{#each owner.libraryFonts as option (option.id)}<option value={option.id}>{option.family}</option>{/each}
				</select>
			{/snippet}
		</Field>
		<Button type="submit">Add font</Button>
	</form>
	{#if !owner.libraryFonts.length}<p><a href="/fonts">Add fonts to the library</a> first.</p>{/if}

	<h3>Other fonts it uses</h3>
	{#if owner.otherFonts?.length}
		<ul class={styles.fonts}>
			{#each owner.otherFonts as font (font.id)}
				<li>
					<a
						href="/fonts/{font.id}"
						class={styles.sample}
						style:font-family="'{font.family}', system-ui"
					>
						{font.family}
					</a>
					<form
						method="POST"
						action="?/otherFont"
						use:enhance
					>
						<input
							type="hidden"
							name="font"
							value={font.id}
						/>
						<Button
							type="submit"
							variant="secondary"
						>
							Remove<span class="sr-only"> {font.family}</span>
						</Button>
					</form>
				</li>
			{/each}
		</ul>
	{:else}
		<p>None.</p>
	{/if}
	<form
		method="POST"
		action="?/otherFont"
		class="toolbar"
		use:enhance
	>
		<input
			type="hidden"
			name="use"
			value="yes"
		/>
		<Field label="Add a font without a role">
			{#snippet children(control)}
				<select
					{...control}
					name="font"
					required
				>
					{#each owner.libraryFonts as option (option.id)}<option value={option.id}>{option.family}</option>{/each}
				</select>
			{/snippet}
		</Field>
		<Button
			type="submit"
			variant="secondary"
		>
			Add
		</Button>
	</form>
{/if}

<h2>Collections</h2>
{#if owner.collections.length}
	<ul>
		{#each owner.collections as collection (collection.slug)}
			<li><a href="/collections/{collection.slug}">{collection.name}</a> ({collection.count} icons)</li>
		{/each}
	</ul>
{:else}
	<p>None yet. A collection’s settings say which flavour, brand or project it’s for.</p>
{/if}

<h2>Every icon it uses</h2>
{#if owner.everyIcon.length}
	<IconGrid
		icons={owner.everyIcon}
		onopen={(icon) => ((chosen = icon), (open = true))}
	/>
{:else}
	<p>None yet.</p>
{/if}

{#if !flavour}
	<details>
		<summary>Settings</summary>
		<form
			method="POST"
			action="?/settings"
			use:enhance={keep}
		>
			<Field label="Name">
				{#snippet children(control)}<input
						{...control}
						name="name"
						value={owner.name}
						required
					/>{/snippet}
			</Field>
			<fieldset>
				<legend>It’s a</legend>
				<label><input
						type="radio"
						name="kind"
						value="project"
						checked={owner.kind === `project`}
					/> Project</label>
				<label><input
						type="radio"
						name="kind"
						value="brand"
						checked={owner.kind === `brand`}
					/> Brand</label>
			</fieldset>
			<Field
				label="Folder on this computer"
				help="Its icons go in icons/, named by role, and its fonts in fonts/ with a fonts.css. Only files this app wrote there are ever removed. Leave it empty to stop syncing"
			>
				{#snippet children(control)}<input
						{...control}
						name="folder"
						value={folder}
					/>{/snippet}
			</Field>
			<fieldset>
				<legend>Write the icons as</legend>
				<label><input
						type="radio"
						name="format"
						value="files"
						checked={owner.format !== `sprite`}
					/> One SVG file per role</label>
				<label><input
						type="radio"
						name="format"
						value="sprite"
						checked={owner.format === `sprite`}
					/> One sprite.svg</label>
			</fieldset>
			<Field
				label="Icon colour"
				help="currentColor follows the text colour; empty keeps the icons’ own colours"
			>
				{#snippet children(control)}<input
						{...control}
						name="colour"
						value={owner.style?.colour ?? ``}
					/>{/snippet}
			</Field>
			<Field
				label="Stroke width"
				help="Empty keeps the original"
			>
				{#snippet children(control)}<input
						{...control}
						name="stroke"
						type="number"
						min="0"
						step="0.25"
						value={owner.style?.stroke ?? ``}
					/>{/snippet}
			</Field>
			<Field
				label="Size in pixels"
				help="Empty leaves width and height off"
			>
				{#snippet children(control)}<input
						{...control}
						name="size"
						type="number"
						min="1"
						value={owner.style?.size ?? ``}
					/>{/snippet}
			</Field>
			<Button type="submit">Save settings</Button>
		</form>
		{#if folder}
			<form
				method="POST"
				action="?/sync"
				use:enhance
			>
				<Button
					type="submit"
					variant="secondary"
				>
					Sync now
				</Button>
			</form>
		{/if}
		<form
			method="POST"
			action="?/delete"
		>
			<p>Deleting it leaves its icons, fonts and collections in the library, and its synced files where they are.</p>
			<Button
				type="submit"
				variant="secondary"
				tone="danger"
			>
				Delete {owner.name}
			</Button>
		</form>
	</details>
{/if}

<IconDetails
	icon={chosen}
	bind:open
	collections={page.data.collections}
	sources={page.data.sources}
/>
