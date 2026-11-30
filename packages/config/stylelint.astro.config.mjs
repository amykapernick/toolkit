// Combine with the main one: extends: [base, astro]. Needs postcss-html in the project
export default {
	overrides: [{ files: [`**/*.astro`], customSyntax: `postcss-html` }],
};
