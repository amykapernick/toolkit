import config from '@amykapernick/config/eslint/svelte';
import { react } from '@amykapernick/config/eslint/react';

export default [
	...config,
	react,
	{ ignores: [`packages/cli/templates/**`, `packages/cli/snippets/**`] },
	// Storybook reads these without running them, and only understands plain strings
	{ files: [`**/*.stories.tsx`], rules: { '@stylistic/quotes': `off` } },
	{ ignores: [`storybook-static/**`] },
	// Svelte markup uses normal quotes
	{ files: [`**/*.svelte`], rules: { '@stylistic/quotes': `off` } },
];
