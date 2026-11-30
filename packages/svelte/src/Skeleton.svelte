<script lang="ts">
	const { rows = 3 }: { rows?: number } = $props();
</script>

<div class="tk-skeleton" aria-hidden="true">
	{#each { length: rows } as _, index (index)}<span></span>{/each}
</div>
