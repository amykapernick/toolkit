<script lang="ts">
	import { Card, PageTitle } from '@amykapernick/svelte';
	import styles from './index.module.css';

	const { title }: { title: string } = $props();
</script>

<div class={styles.hero}>
	<PageTitle {title} />
	<Card tag="section"><h2>Getting started</h2><p>Start here.</p></Card>
</div>
