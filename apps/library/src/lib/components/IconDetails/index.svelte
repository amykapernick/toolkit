<script lang="ts">
	// Preview, export style, copying and downloading, tags and collections for one icon
	import { enhance } from '$app/forms';
	import { page } from '$app/state';
	import { Button, Field, Modal } from '@amykapernick/svelte';
	import {
		exportStyle,
		iconUrl,
		saveStyle,
	} from '#lib/exportStyle.svelte.ts';
	import { takesColour } from '#lib/iconStyle.ts';
	import { styleSvg, toCss, toDataUri, toJsx } from '#lib/svg.ts';
	import type { Icon } from '#lib/types.ts';
	import styles from './index.module.css';

	type Source = {
		url: string;
		title: string;
		licence: string;
		licenceUrl?: string;
	};
	let {
		icon,
		open = $bindable(false),
		collections,
		sources,
	}: {
		icon: Icon | null;
		open?: boolean;
		collections: Record<string, { name: string; icons: string[] }>;
		sources: Record<string, Source>;
	} = $props();

	const name = $derived(icon?.id.split(`/`).at(-1) ?? ``);
	const set = $derived(icon?.id.split(`/`)[0] ?? ``);
	const svg = $derived(icon ? styleSvg(icon.svg, exportStyle, !takesColour(icon.style)) : ``);
	const formats = $derived([
		{ label: `SVG`, text: svg },
		{ label: `JSX`, text: toJsx(svg) },
		{ label: `Data URI`, text: toDataUri(svg) },
		{ label: `CSS url()`, text: toCss(svg) },
	]);
	let status = $state(``);
	// Set when the page was opened to choose an icon for a role
	const choosingFor = $derived(page.url.searchParams.get(`for`) ?? ``);
	const choosingRole = $derived(page.url.searchParams.get(`role`) ?? ``);

	async function copy(label: string, text: string) {
		try {
			await navigator.clipboard.writeText(text);
			status = `Copied ${name} as ${label}`;
		} catch {
			status = `Couldn’t copy. Your browser may need permission`;
		}
	}

	$effect(() => {
		if (!open) status = ``;
	});
</script>

<Modal
	bind:open
	title={name || `Icon`}
>
	{#if icon}
		<div
			class={styles.preview}
			aria-hidden="true"
		>
			<!-- eslint-disable-next-line svelte/no-at-html-tags -- SVGO takes scripts out of icons on import -->
			{@html styleSvg(icon.svg, { ...exportStyle, size: `` }, !takesColour(icon.style))}
		</div>
		<p class={styles.meta}>
			<a href="/?set={set}">{set}</a> · {icon.id}
			{#if sources[set]}
				<br />From <a href={sources[set].url}>{sources[set].title}</a>,
				licence:
				{#if sources[set].licenceUrl}<a href={sources[set].licenceUrl}>
						{sources[set].licence}
					</a>{:else}{sources[set].licence}{/if}
			{/if}
		</p>

		<fieldset class={styles.group}>
			<legend>Export style</legend>
			<Field
				label="Colour"
				help="Any CSS colour. currentColor follows the text colour; empty keeps the icon’s own colours. Full colour icons and emoji always keep theirs"
			>
				{#snippet children(control)}<input
						{...control}
						list="colours"
						bind:value={exportStyle.colour}
						onchange={saveStyle}
					/>{/snippet}
			</Field>
			<datalist id="colours">
				<option value="currentColor"></option>
			</datalist>
			<Field
				label="Stroke width"
				help="Empty keeps the original"
			>
				{#snippet children(control)}<input
						{...control}
						type="number"
						min="0"
						step="0.25"
						bind:value={exportStyle.stroke}
						onchange={saveStyle}
					/>{/snippet}
			</Field>
			<Field
				label="Size in pixels"
				help="Empty leaves width and height off, so it fills its container"
			>
				{#snippet children(control)}<input
						{...control}
						type="number"
						min="1"
						bind:value={exportStyle.size}
						onchange={saveStyle}
					/>{/snippet}
			</Field>
		</fieldset>

		<h3>Copy or download</h3>
		<p class={styles.actions}>
			{#each formats as format (format.label)}
				<Button
					variant="secondary"
					onclick={() => copy(format.label, format.text)}
				>
					Copy {format.label}
				</Button>
			{/each}
			<Button
				href={iconUrl(icon.id)}
				download="{name}.svg"
			>
				Download SVG
			</Button>
		</p>
		<p
			class={styles.status}
			role="status"
		>
			{status}
		</p>

		<form
			class={styles.form}
			method="POST"
			action="/?/tags"
			use:enhance={() =>
				async ({ update }) =>
					update({ reset: false })}
		>
			<input
				type="hidden"
				name="id"
				value={icon.id}
			/>
			<Field
				label="Tags"
				help="Separate them with commas. Search finds icons by these"
			>
				{#snippet children(control)}<input
						{...control}
						name="tags"
						value={icon.tags.join(`, `)}
					/>{/snippet}
			</Field>
			<Button
				type="submit"
				variant="secondary"
			>
				Save tags
			</Button>
		</form>

		<form
			class={styles.form}
			method="POST"
			action="/?/role"
			use:enhance={() =>
				async ({ result, update }) => {
					await update({ reset: false });
					status =
						result.type === `success`
							? `Saved ${name} as the icon for that role`
							: `Couldn’t save that role`;
				}}
		>
			<input
				type="hidden"
				name="id"
				value={icon.id}
			/>
			<fieldset class={styles.group}>
				<legend>Use it for a role</legend>
				<Field label="For">
					{#snippet children(control)}
						<select
							{...control}
							name="for"
							value={choosingFor}
							required
						>
							{#each page.data.owners as owner (owner.ref)}<option value={owner.ref}>
									{owner.name} ({owner.kind})
								</option>{/each}
						</select>
					{/snippet}
				</Field>
				<Field
					label="Role"
					help="Pick one or type your own, like cart"
				>
					{#snippet children(control)}<input
							{...control}
							name="role"
							list="details-roles"
							value={choosingRole}
							pattern="[a-z][a-z0-9\-]*"
							required
						/>{/snippet}
				</Field>
				<datalist id="details-roles">
					{#each page.data.iconRoles as role (role)}<option value={role}></option>{/each}
				</datalist>
			</fieldset>
			<Button
				type="submit"
				variant={choosingFor ? `primary` : `secondary`}
			>
				Use {name}
			</Button>
		</form>

		{#if Object.keys(collections).length}
			<form
				class={styles.form}
				method="POST"
				action="/?/membership"
				use:enhance={() =>
					async ({ update }) =>
						update({ reset: false })}
			>
				<input
					type="hidden"
					name="id"
					value={icon.id}
				/>
				<fieldset class={styles.group}>
					<legend>Collections</legend>
					{#each Object.entries(collections) as [slug, collection] (slug)}
						<label class={styles.check}>
							<input
								type="checkbox"
								name="collections"
								value={slug}
								checked={collection.icons.includes(icon.id)}
							/>
							{collection.name}
						</label>
					{/each}
				</fieldset>
				<Button
					type="submit"
					variant="secondary"
				>
					Save collections
				</Button>
			</form>
		{/if}
	{/if}
</Modal>
