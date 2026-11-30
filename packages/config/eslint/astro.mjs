// Needs eslint-plugin-astro and eslint-plugin-jsx-a11y-x in the project. Add `react` from ./react.mjs
// if the site has React components
import astro from 'eslint-plugin-astro';
import base, { browserAndNode, parser, plugins, rules } from './index.mjs';

export default [
	...base,
	...astro.configs.recommended,
	...astro.configs[`jsx-a11y-strict`],
	{
		files: [`**/*.astro`],
		languageOptions: { globals: browserAndNode, parserOptions: { parser } },
		plugins,
		rules: {
			...rules,
			// Expressions in markup don't follow script indentation
			'@stylistic/indent': `off`,
		},
	},
];
