// Needs eslint-plugin-svelte in the project
import svelte from 'eslint-plugin-svelte';
import globals from 'globals';
import base, { parser } from './index.mjs';

export default [
	...base,
	...svelte.configs.recommended,
	{
		files: [`**/*.svelte`, `**/*.svelte.ts`, `**/*.svelte.js`],
		languageOptions: {
			globals: { ...globals.browser, ...globals.node },
			parserOptions: { extraFileExtensions: [`.svelte`], parser },
		},
		rules: {
			// Reports the Svelte compiler's own warnings, including accessibility ones
			'svelte/valid-compile': [`error`, { ignoreWarnings: false }],
		},
	},
];
