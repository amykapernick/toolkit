export default {
	extends: [`html-validate:recommended`, `html-validate:a11y`],
	rules: {
		'prefer-native-element': `error`,
		'no-redundant-role': `error`,
		'no-redundant-aria-label': `error`,
		'no-inline-style': `off`,
		'void-style': `off`,
		'long-title': `off`,
	},
};
