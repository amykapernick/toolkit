<script lang="ts">
	// Give it errors when a form is submitted, as it takes focus when they change
	const { title = 'There’s a problem', level = 2, errors, focus = true }: {
		title?: string;
		level?: 2 | 3 | 4;
		/** `id` is the field's */
		errors: { id: string; message: string }[];
		focus?: boolean;
	} = $props();

	const id = $props.id();
	let summary: HTMLElement | undefined = $state();

	// Text, so a new list of the same errors doesn't take focus again
	const messages = $derived(errors.map((error) => `${error.id} ${error.message}`).join(', '));

	$effect(() => {
		if (focus && messages) summary?.focus();
	});
</script>

{#if errors.length}
	<section bind:this={summary} class="tk-notice tk-error_summary" data-tone="error" aria-labelledby="{id}-title" tabindex="-1">
		<svelte:element this={`h${level}`} id="{id}-title">{title}</svelte:element>
		<ul>{#each errors as error (error.id)}<li><a href="#{error.id}">{error.message}</a></li>{/each}</ul>
	</section>
{/if}
