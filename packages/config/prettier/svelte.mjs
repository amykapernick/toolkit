// Needs prettier-plugin-svelte in the project
import base from './index.mjs';

export default {
	...base,
	plugins: [`prettier-plugin-svelte`],
	overrides: [{ files: `*.svelte`, options: { parser: `svelte` } }],
};
