<script lang="ts">
	import '@amykapernick/tokens/fonts/joey.css';
	import '@amykapernick/tokens/flavours/joey.css';
	import '@amykapernick/styles/index.css';
	import { page } from '$app/state';
	import styles from './layout.module.css';

	const { data, children } = $props();
	const here = (href: string) =>
		page.url.pathname + page.url.search === href ? `page` : undefined;
</script>

<svelte:head>
	<!-- Every font in the library, so any page can show them -->
	<link
		rel="stylesheet"
		href="/fonts/faces"
	/>
</svelte:head>

<div class={styles.app}>
	{#if data.library}
		<nav
			class={styles.nav}
			aria-label="Library"
		>
			<ul>
				<li>
					<a
						href="/"
						aria-current={here(`/`)}
					>
						All icons
					</a>
				</li>
				<li>
					<a
						href="/import"
						aria-current={here(`/import`)}
					>
						Import icons
					</a>
				</li>
				<li>
					<a
						href="/fonts"
						aria-current={here(`/fonts`)}
					>
						Fonts
					</a>
				</li>
				<li>
					<a
						href="/setup"
						aria-current={here(`/setup`)}
					>
						Library folder
					</a>
				</li>
			</ul>
			<h2>Flavours</h2>
			<ul>
				{#each data.owners.filter((owner) => owner.kind === `flavour`) as owner (owner.ref)}
					<li>
						<a
							href="/{owner.ref}"
							aria-current={here(`/${owner.ref}`)}
						>
							{owner.name}
						</a>
					</li>
				{/each}
			</ul>
			<h2>Brands and projects</h2>
			<ul>
				{#each data.owners.filter((owner) => owner.kind !== `flavour`) as owner (owner.ref)}
					<li>
						<a
							href="/{owner.ref}"
							aria-current={here(`/${owner.ref}`)}
						>
							{owner.name}
						</a>
						<span class={styles.count}>{owner.kind}</span>
					</li>
				{/each}
				<li>
					<a
						href="/owner"
						aria-current={here(`/owner`)}
					>
						Add one
					</a>
				</li>
			</ul>
			<h2>Collections</h2>
			{#if Object.keys(data.collections).length}
				<ul>
					{#each Object.entries(data.collections) as [slug, collection] (slug)}
						<li>
							<a
								href="/collections/{slug}"
								aria-current={here(`/collections/${slug}`)}
							>
								{collection.name}
							</a>
							<span class={styles.count}>
								{collection.icons.length}<span class="sr-only">
									icons
								</span>{#if data.links[slug]}<span
										class="sr-only"
									>
										, synced to a folder
									</span><span aria-hidden="true">
										⟳
									</span>{/if}
							</span>
						</li>
					{/each}
				</ul>
			{:else}
				<p class={styles.count}>Select icons and add them to one</p>
			{/if}
			<h2>Sets</h2>
			<ul>
				{#each data.sets as set (set.name)}
					<li>
						<a
							href="/?set={set.name}"
							aria-current={here(`/?set=${set.name}`)}
						>
							{set.name}
						</a>
						<span class={styles.count}>
							{set.count}<span class="sr-only"> icons</span>
						</span>
					</li>
				{/each}
			</ul>
		</nav>
	{/if}
	<main class={styles.main}>{@render children()}</main>
</div>
