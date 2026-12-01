<script lang="ts">
	const { label = 'Loading' }: { label?: string } = $props();
</script>

<span class="tk-spinner"><span class="sr-only">{label}</span></span>
