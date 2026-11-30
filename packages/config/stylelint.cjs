module.exports = {
	plugins: [require.resolve(`stylelint-order`), require.resolve(`stylelint-use-nesting`)],
	extends: [
		require.resolve(`stylelint-config-property-sort-order-smacss`),
		require.resolve(`stylelint-config-standard`),
	],
	overrides: [
		// Needs postcss-html in the project
		{ files: [`**/*.svelte`, `**/*.astro`], customSyntax: `postcss-html` },
	],
	ignoreFiles: [
		`**/*.tsx`,
		`**/*.ts`,
		`**/*.js`,
		`**/*.jsx`,
		`**/*.json`,
		`**/*.cjs`,
		`**/*.mjs`,
	],
	rules: {
		'at-rule-empty-line-before': `always`,
		'at-rule-no-unknown': [
			true,
			{
				ignoreAtRules: [`include`, `mixin`, `import`],
			},
		],
		'block-no-empty': true,
		'color-hex-length': `long`,
		'color-named': `never`,
		'color-no-invalid-hex': true,
		'comment-empty-line-before': `always`,
		'comment-no-empty': true,
		'custom-property-pattern': null,
		'csstools/use-nesting': `always`,
		'declaration-block-no-duplicate-properties': [
			true,
			{
				ignore: [`consecutive-duplicates`],
			},
		],
		'declaration-block-no-shorthand-property-overrides': true,
		'declaration-block-no-redundant-longhand-properties': [
			true,
			{
				ignoreShorthands: [
					`grid-template`,
					`grid-column`,
					`grid-row`,
					`font`,
				],
			},
		],
		'declaration-no-important': true,
		// postcss-advanced-variables ($blue) and @mixin blocks aren't standard CSS, so these rules can't read them
		'declaration-property-value-no-unknown': null,
		'function-calc-no-unspaced-operator': true,
		'function-url-no-scheme-relative': true,
		'import-notation': null,
		'length-zero-no-unit': true,
		'no-descending-specificity': null,
		'no-duplicate-at-import-rules': true,
		'no-duplicate-selectors': true,
		'no-invalid-double-slash-comments': true,
		'no-invalid-position-at-import-rule': null,
		'nesting-selector-no-missing-scoping-root': [
			true,
			{ ignoreAtRules: [`mixin`] },
		],
		'number-max-precision': 3,
		'order/order': [`custom-properties`, `declarations`],
		// "prettier/prettier": true,
		'property-no-unknown': [
			true,
			{
				ignoreProperties: [`composes`, `font-named-instance`],
			},
		],
		'rule-empty-line-before': [
			`always`,
			{
				except: [`after-single-line-comment`, `first-nested`],
			},
		],
		'selector-class-pattern': null,
		'selector-max-attribute': 3,
		'selector-nested-pattern': `^&`,
		'selector-pseudo-class-no-unknown': [
			true,
			{
				ignorePseudoClasses: [`global`],
			},
		],
		'selector-pseudo-element-colon-notation': `double`,
		'selector-pseudo-element-no-unknown': true,
		'selector-type-no-unknown': true,
		'shorthand-property-no-redundant-values': true,
		'string-no-newline': true,
		'unit-no-unknown': true,
		'value-keyword-case': [
			`lower`,
			{
				ignoreKeywords: `currentColor`,
			},
		],
	},
};
