import base from '@amykapernick/config/eslint';
import astro from '@amykapernick/config/eslint.astro';
import react from '@amykapernick/config/eslint.react';
import svelte from '@amykapernick/config/eslint.svelte';

export default [
	...base,
	...astro,
	...react,
	...svelte,
	{ ignores: [`packages/cli/templates/**`, `packages/cli/snippets/**`] },
	// Storybook reads these without running them, and only understands plain strings
	{ files: [`**/*.stories.tsx`], rules: { '@stylistic/quotes': `off` } },
	// Svelte markup uses normal quotes
	{ files: [`**/*.svelte`], rules: { '@stylistic/quotes': `off` } },
];
