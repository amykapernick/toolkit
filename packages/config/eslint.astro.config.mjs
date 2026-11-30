// Combine with the main one: [...base, ...astro]. Needs eslint-plugin-astro and eslint-plugin-jsx-a11y-x
import astro from 'eslint-plugin-astro';
import { browserAndNode, parser, plugins, rules } from './eslint.config.mjs';

export default [
	...astro.configs.recommended,
	...astro.configs[`jsx-a11y-strict`],
	{
		files: [`**/*.astro`],
		languageOptions: { globals: browserAndNode, parserOptions: { parser } },
		plugins,
		// Expressions in markup don't follow script indentation
		rules: { ...rules, '@stylistic/indent': `off` },
	},
	// The scripts inside them, which start part way across the page
	{ files: [`**/*.astro/*.{js,ts}`], rules: { '@stylistic/indent': `off` } },
];
