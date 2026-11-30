// Combine with the main one: extends: [base, svelte]. Needs postcss-html in the project
export default {
	overrides: [{ files: [`**/*.svelte`], customSyntax: `postcss-html` }],
};
