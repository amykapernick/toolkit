import config from '@amykapernick/config/eslint/svelte';
import { react } from '@amykapernick/config/eslint/react';

export default [
	...config,
	react,
	{ ignores: [`packages/cli/templates/**`, `packages/cli/snippets/**`] },
	// Svelte markup uses normal quotes
	{ files: [`**/*.svelte`], rules: { '@stylistic/quotes': `off` } },
];
