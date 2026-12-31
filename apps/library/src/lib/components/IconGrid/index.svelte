<script lang="ts">
	// Each icon opens its details, can be dragged into another app, and has a checkbox for `form` if there is one
	import MainColour from '#lib/components/MainColour/index.svelte';
	import { exportStyle, iconUrl } from '#lib/exportStyle.svelte.ts';
	import { takesColour } from '#lib/iconStyle.ts';
	import { styleSvg } from '#lib/svg.ts';
	import type { Icon } from '#lib/types.ts';
	import styles from './index.module.css';

	const {
		icons,
		form,
		onopen,
	}: { icons: Icon[]; form?: string; onopen: (icon: Icon) => void } = $props();

	const name = (id: string) => id.split(`/`).at(-1);

	function ondragstart(event: DragEvent, icon: Icon) {
		const svg = styleSvg(icon.svg, exportStyle, !takesColour(icon.style));
		event.dataTransfer?.setData(`text/plain`, svg);
		// Dropped on the desktop or a file manager, Chromium saves it as a file
		event.dataTransfer?.setData(
			`DownloadURL`,
			`image/svg+xml:${name(icon.id)}.svg:${new URL(iconUrl(icon.id), location.href)}`
		);
	}
</script>

<MainColour />

<ul class={styles.grid}>
	{#each icons as icon (icon.id)}
		<li class={styles.tile}>
			{#if form}<label class={styles.select}>
					<input
						type="checkbox"
						name="ids"
						value={icon.id}
						{form}
					/>
					<span class="sr-only">Select {name(icon.id)}</span>
				</label>{/if}
			<button
				type="button"
				class={styles.icon}
				draggable="true"
				ondragstart={(event) => ondragstart(event, icon)}
				onclick={() => onopen(icon)}
			>
				<span
					class={styles.preview}
					aria-hidden="true"
				>
					<!-- eslint-disable-next-line svelte/no-at-html-tags -- SVGO takes scripts out of icons on import -->
					{@html styleSvg(icon.svg, { ...exportStyle, size: `` }, !takesColour(icon.style))}
				</span>
				<span class={styles.name}>{name(icon.id)}</span>
			</button>
		</li>
	{/each}
</ul>
