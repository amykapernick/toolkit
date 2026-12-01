<script lang="ts">
	import { setTheme } from '@amykapernick/utils';
	import { onMount } from 'svelte';
	import SegmentedToggle from './SegmentedToggle.svelte';

	type Choice = 'device' | 'light' | 'dark';

	const { legend = 'Theme' }: { legend?: string } = $props();
	let value: Choice = $state('device');

	onMount(() => {
		const { theme } = document.documentElement.dataset;
		if (theme === 'light' || theme === 'dark') value = theme;
	});
</script>

<SegmentedToggle {legend} options={[{ value: 'device', label: 'Device' }, { value: 'light', label: 'Light' }, { value: 'dark', label: 'Dark' }]} bind:value onchange={(choice: Choice) => setTheme(choice === 'device' ? null : choice)} />
