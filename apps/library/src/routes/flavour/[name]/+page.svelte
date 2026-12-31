<script lang="ts">
	import OwnerPage from '#lib/components/OwnerPage/index.svelte';

	const { data, form } = $props();
</script>

<OwnerPage
	owner={data.owner}
	{form}
/>
