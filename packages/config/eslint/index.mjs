// House's rules, on aimhigher's plugins: ESLint 10, with import-x in place of the unmaintained import
import js from '@eslint/js';
import stylistic from '@stylistic/eslint-plugin';
import eslintTs from '@typescript-eslint/eslint-plugin';
import tsParser from '@typescript-eslint/parser';
import importX from 'eslint-plugin-import-x';
import globals from 'globals';

export const parser = tsParser;

export const plugins = {
	'import-x': importX,
	'@typescript-eslint': eslintTs,
	'@stylistic': stylistic,
};

export const rules = {
	'@stylistic/indent': [`error`, `tab`, { SwitchCase: 1, VariableDeclarator: 1 }],
	'@stylistic/arrow-spacing': [`error`, { before: true, after: true }],
	'@stylistic/comma-dangle': [`error`, {
		objects: `only-multiline`,
		arrays: `only-multiline`,
		imports: `never`,
		exports: `never`,
		functions: `never`,
	}],
	'@stylistic/quotes': [`error`, `backtick`],
	'@stylistic/brace-style': [`error`, `stroustrup`, { allowSingleLine: true }],
	'no-var': `error`,
	'one-var': [`error`, `never`],
	'no-unused-vars': `off`,
	'@typescript-eslint/no-unused-vars': [`warn`, { argsIgnorePattern: `^_` }],
	'import-x/order': [`error`, {
		groups: [`builtin`, `external`, `internal`, `parent`, `sibling`, `index`, `object`, `type`],
	}],
	'@typescript-eslint/consistent-type-imports': [`error`, { prefer: `type-imports`, fixStyle: `separate-type-imports` }],
};

export const ignores = [
	`**/node_modules/**`, `**/dist/**`, `**/build/**`, `**/.astro/**`, `**/.netlify/**`, `**/.svelte-kit/**`,
	`**/.wrangler/**`, `**/storybook-static/**`, `**/tests/report/**`, `**/tests/results/**`,
];

export const browserAndNode = { ...globals.browser, ...globals.node };

export default [
	{ ignores },
	{ files: [`**/*.{js,cjs,mjs,jsx}`], ...js.configs.recommended },
	{
		files: [`**/*.{js,cjs,mjs,jsx,ts,tsx}`],
		languageOptions: { parser, globals: browserAndNode },
		plugins,
		rules,
	},
	{
		// Playwright reads fixtures from the first parameter, so tests without any need `({}, testInfo)`
		files: [`**/tests/**`, `**/a11y/src/**`],
		rules: { 'no-empty-pattern': [`error`, { allowObjectPatternsAsParameters: true }] },
	},
];
