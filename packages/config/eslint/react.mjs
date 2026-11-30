// Needs eslint-plugin-jsx-a11y and eslint-plugin-react-hooks in the project
import jsxA11y from 'eslint-plugin-jsx-a11y';
import reactHooks from 'eslint-plugin-react-hooks';
import base from './index.mjs';

export const react = {
	files: [`**/*.{tsx,jsx}`],
	languageOptions: { parserOptions: { ecmaFeatures: { jsx: true } } },
	plugins: { 'jsx-a11y': jsxA11y, 'react-hooks': reactHooks },
	rules: {
		...jsxA11y.flatConfigs.recommended.rules,
		'react-hooks/rules-of-hooks': `error`,
		'react-hooks/exhaustive-deps': `warn`,
	},
};

export default [...base, react];
