<script lang="ts">
	import '@amykapernick/tokens/fonts/{{flavour}}.css';
	import '@amykapernick/tokens/flavours/{{flavour}}.css';
	import '@amykapernick/styles/index.css';

	const { children } = $props();
</script>

<main>{@render children()}</main>
