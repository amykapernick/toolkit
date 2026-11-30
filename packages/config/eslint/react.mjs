// Needs eslint-plugin-jsx-a11y-x and eslint-plugin-react-hooks in the project
import jsxA11y from 'eslint-plugin-jsx-a11y-x';
import reactHooks from 'eslint-plugin-react-hooks';
import base from './index.mjs';

const strict = jsxA11y.configs.strict ?? jsxA11y.flatConfigs.strict;

export const react = {
	files: [`**/*.{tsx,jsx}`],
	languageOptions: { parserOptions: { ecmaFeatures: { jsx: true } } },
	plugins: { ...strict.plugins, 'react-hooks': reactHooks },
	rules: {
		...strict.rules,
		'react-hooks/rules-of-hooks': `error`,
		'react-hooks/exhaustive-deps': `warn`,
	},
};

export default [...base, react];
