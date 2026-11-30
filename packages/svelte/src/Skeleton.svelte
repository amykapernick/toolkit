<script lang="ts">
	const { rows = 3 }: { rows?: number } = $props();
</script>

<div class="tk-skeleton">
	{#each { length: rows } as _, index (index)}<span></span>{/each}
</div>
