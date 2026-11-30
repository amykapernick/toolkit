<script lang="ts">
	import '@fontsource/montserrat/400.css';
	import '@fontsource/montserrat/700.css';
	import '@amykapernick/tokens/flavours/{{flavour}}.css';
	import '@amykapernick/styles/index.css';

	const { children } = $props();
</script>

<main>{@render children()}</main>

<style>
	main {
		max-width: 60rem;
		margin: 0 auto;
		padding: 2rem 1rem;
	}
</style>
