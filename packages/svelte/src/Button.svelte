<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { HTMLAnchorAttributes, HTMLButtonAttributes } from 'svelte/elements';

	type Common = {
		variant?: 'primary' | 'secondary' | 'text';
		tone?: 'success' | 'warning' | 'danger';
		children: Snippet;
	};
	type Props = Common & (
		| ({ href: string } & Omit<HTMLAnchorAttributes, 'href' | 'children'>)
		| ({ href?: undefined } & Omit<HTMLButtonAttributes, 'children'>)
	);

	const { variant = 'primary', tone, children, ...rest }: Props = $props();
	const shared = $derived({ 'data-variant': variant, 'data-tone': tone });
</script>

{#if rest.href !== undefined}
	<a {...rest as HTMLAnchorAttributes} {...shared} class={['tk-button', rest.class]}>{@render children()}</a>
{:else}
	<button type="button" {...rest as HTMLButtonAttributes} {...shared} class={['tk-button', rest.class]}>{@render children()}</button>
{/if}
