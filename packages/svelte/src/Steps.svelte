<script lang="ts">
	/** `current` is a position, from 0 */
	const { label = 'Progress', steps, current }: { label?: string; steps: string[]; current: number } = $props();
</script>

<ol class="tk-steps" aria-label={label}>
	{#each steps as step, index (step)}
		<li data-done={index < current ? '' : undefined} aria-current={index === current ? 'step' : undefined}><span>{#if index < current}<span class="sr-only">Done: </span>{/if}{step}</span></li>
	{/each}
</ol>
