// Base rules shared by house, kaperscrewe_api, wedding and workshop_api
import eslintImport from 'eslint-plugin-import';
import eslintTs from '@typescript-eslint/eslint-plugin';
import stylistic from '@stylistic/eslint-plugin';
import tsParser from '@typescript-eslint/parser';
import globals from 'globals';

export const plugins = {
	'import': eslintImport,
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
	'no-unused-vars': `off`,
	'@typescript-eslint/no-unused-vars': [`warn`, { argsIgnorePattern: `^_` }],
	'one-var': [`error`, `never`],
	'import/order': [`error`, {
		groups: [`builtin`, `external`, `internal`, `parent`, `sibling`, `index`, `object`, `type`],
	}],
	'@typescript-eslint/consistent-type-imports': [`error`, { prefer: `type-imports`, fixStyle: `separate-type-imports` }],
};

export const parser = tsParser;

export default [
	{ ignores: [`**/node_modules/**`, `**/dist/**`, `**/build/**`, `**/.astro/**`, `**/.netlify/**`, `**/.svelte-kit/**`] },
	{
		files: [`**/*.{js,cjs,mjs,jsx,ts,tsx}`],
		languageOptions: { parser: tsParser, globals: { ...globals.browser, ...globals.node } },
		plugins,
		rules,
	},
];
