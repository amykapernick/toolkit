// Needs eslint-plugin-astro, eslint-plugin-jsx-a11y and eslint-plugin-react-hooks in the project
import astro from 'eslint-plugin-astro';
import base, { parser, plugins, rules } from './index.mjs';
import { react } from './react.mjs';

export default [
	...base,
	react,
	...astro.configs.recommended,
	...astro.configs[`jsx-a11y-recommended`],
	{ files: [`**/*.astro`], languageOptions: { parserOptions: { parser } }, plugins, rules },
];
