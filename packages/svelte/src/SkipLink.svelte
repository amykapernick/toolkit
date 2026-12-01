<script lang="ts">
	/** First on the page. `href` is the id of `<main>` */
	const { href = '#main', label = 'Skip to content' }: { href?: string; label?: string } = $props();
</script>

<a class="tk-skip" {href}>{label}</a>
