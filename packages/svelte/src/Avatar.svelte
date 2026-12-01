<script lang="ts">
	import { initials } from '@amykapernick/utils';

	/** `decorative` is for when the name is next to it */
	const { name, src, decorative = false }: { name: string; src?: string; decorative?: boolean } = $props();
</script>

<span class="tk-avatar">
	{#if src}<img {src} alt={decorative ? '' : name} />
	{:else}<span aria-hidden="true">{initials(name)}</span>{#if !decorative}<span class="sr-only">{name}</span>{/if}
	{/if}
</span>
