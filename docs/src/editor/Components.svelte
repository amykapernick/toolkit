<script>
	import { components, declarations } from '@amykapernick/tokens';
	import Cell from './Cell.svelte';
	import Sample from './Sample.svelte';
	import { matches } from './logic.js';
	import { editor } from './state.svelte.js';

	const { part } = $props();

	let search = $state('');
	const current = $derived(components[part] ? part : 'basics');
	const listed = $derived(Object.entries(components).filter(([name, variants]) => matches([name, ...variants.map((variant) => variant.name)].join(' '), search)));
	const troubled = $derived(new Set(editor.problems.flatMap(({ text, ground }) => [text, ground])));
	const hasProblem = (variants) => variants.some(({ slots }) => Object.values(slots).some((token) => troubled.has(token)));
</script>

<div class="editor_split">
	<div class="editor_list">
		<label>Find a component <input type="search" bind:value={search} /></label>
		<ul>
			{#each listed as [name, variants] (name)}
				<li><a href="#components-{name}" aria-current={current === name ? 'page' : undefined}>{name}<span class="sr-only"> component</span>{hasProblem(variants) ? ' (below AAA)' : ''}</a></li>
			{/each}
		</ul>
	</div>
	<div>
		{#each Object.keys(components) as name (name)}
			<section id="components-{name}" hidden={current !== name}>
				{#if current === name}<h2>{name}</h2>{/if}
			</section>
		{/each}
		{#each components[current] as variant (variant.name)}
			<section class="editor_variant">
				<h3>{variant.name}</h3>
				<div class="editor_samples">
					{#each editor.columns as { name, theme, flavour } (name + theme)}
						<div data-flavour={name} data-theme={theme} style={declarations(flavour).join('')}>
							<p>{flavour.label} {theme}</p>
							<Sample component={current} variant={variant.name} label="{flavour.label} {theme}" />
						</div>
					{/each}
				</div>
				{#if Object.keys(variant.slots).length}
					<div class="tk-table">
						<table>
							<thead><tr><th scope="col">Part</th><th scope="col">Token</th>{#each editor.columns as { name, theme, flavour } (name + theme)}<th scope="col">{flavour.label} {theme}</th>{/each}</tr></thead>
							<tbody>
								{#each Object.entries(variant.slots) as [slot, token] (slot)}
									<tr><th scope="row">{slot}</th><td>{token}</td>{#each editor.columns as column (column.name + column.theme)}<td><Cell {column} {token} /></td>{/each}</tr>
								{/each}
							</tbody>
						</table>
					</div>
				{/if}
			</section>
		{/each}
	</div>
</div>
