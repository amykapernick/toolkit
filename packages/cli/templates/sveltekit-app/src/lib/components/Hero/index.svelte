<script lang="ts">
	import { PageTitle } from '@amykapernick/svelte';
	import styles from './index.module.css';

	const { title }: { title: string } = $props();
</script>

<section class={styles.hero}>
	<PageTitle {title} />
	<p>Start here.</p>
</section>
