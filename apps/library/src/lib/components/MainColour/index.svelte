<script lang="ts">
	// The colour icons with one colour show in, and are copied, downloaded and synced in. Full colour icons and emoji keep theirs
	import { Button, Field } from '@amykapernick/svelte';
	import { exportStyle, saveStyle } from '#lib/exportStyle.svelte.ts';
	import styles from './index.module.css';

	const hex = /^#[0-9a-f]{6}$/i;
</script>

<div class={styles.colour}>
	<Field
		label="Main colour"
		help={hex.test(exportStyle.colour ?? ``)
			? `Icons with one colour use it. Full colour icons and emoji keep theirs`
			: `Following the text colour (${exportStyle.colour || `each icon’s own`}). Pick one to change it`}
	>
		{#snippet children(control)}<input
				{...control}
				type="color"
				value={hex.test(exportStyle.colour ?? ``) ? exportStyle.colour : `#000000`}
				oninput={(event) => {
					exportStyle.colour = event.currentTarget.value;
					saveStyle();
				}}
			/>{/snippet}
	</Field>
	<Button
		variant="secondary"
		disabled={exportStyle.colour === `currentColor`}
		onclick={() => {
			exportStyle.colour = `currentColor`;
			saveStyle();
		}}
	>
		Use the text colour
	</Button>
</div>
