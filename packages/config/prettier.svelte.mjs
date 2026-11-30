// Combine with the main one: { ...base, ...svelte }. Needs prettier-plugin-svelte
export default {
	plugins: [`prettier-plugin-svelte`],
	overrides: [{ files: `*.svelte`, options: { parser: `svelte` } }],
};
