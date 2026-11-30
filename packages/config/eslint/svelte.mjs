// Needs eslint-plugin-svelte in the project
import svelte from 'eslint-plugin-svelte';
import base, { browserAndNode, parser } from './index.mjs';

export default [
	...base,
	...svelte.configs.recommended,
	{
		files: [`**/*.svelte`, `**/*.svelte.ts`, `**/*.svelte.js`],
		languageOptions: {
			globals: browserAndNode,
			parserOptions: { extraFileExtensions: [`.svelte`], parser },
		},
		rules: {
			// Reports the Svelte compiler's own warnings, including its accessibility ones
			'svelte/valid-compile': [`error`, { ignoreWarnings: false }],
		},
	},
];
