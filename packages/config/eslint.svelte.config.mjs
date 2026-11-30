// Combine with the main one: [...base, ...svelte]. Needs eslint-plugin-svelte
import svelte from 'eslint-plugin-svelte';
import { browserAndNode, parser } from './eslint.config.mjs';

export default [
	...svelte.configs.recommended,
	{
		files: [`**/*.svelte`, `**/*.svelte.ts`, `**/*.svelte.js`],
		languageOptions: {
			globals: browserAndNode,
			parserOptions: { extraFileExtensions: [`.svelte`], parser },
		},
		// Reports the Svelte compiler's own warnings, including its accessibility ones
		rules: { 'svelte/valid-compile': [`error`, { ignoreWarnings: false }] },
	},
];
