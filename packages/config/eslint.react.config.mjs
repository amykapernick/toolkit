// Combine with the main one: [...base, ...react]. Needs eslint-plugin-jsx-a11y-x and eslint-plugin-react-hooks
import jsxA11y from 'eslint-plugin-jsx-a11y-x';
import reactHooks from 'eslint-plugin-react-hooks';

const { plugins, rules } = jsxA11y.configs.strict ?? jsxA11y.flatConfigs.strict;

export default [
	{
		files: [`**/*.{tsx,jsx}`],
		languageOptions: { parserOptions: { ecmaFeatures: { jsx: true } } },
		plugins: { ...plugins, 'react-hooks': reactHooks },
		rules: {
			...rules,
			'react-hooks/rules-of-hooks': `error`,
			'react-hooks/exhaustive-deps': `warn`,
		},
	},
];
