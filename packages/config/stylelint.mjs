import { createRequire } from 'node:module';
import noRedundantLightDark from './stylelint-rules/no-redundant-light-dark.mjs';
import nestingAmpersand from './stylelint-rules/nesting-ampersand.mjs';
import noNamedColours from './stylelint-rules/no-named-colours.mjs';
import numberPrecision from './stylelint-rules/number-precision.mjs';
import useNesting from './stylelint-rules/use-nesting.mjs';

const { resolve } = createRequire(import.meta.url);

export default {
	plugins: [resolve(`stylelint-order`), nestingAmpersand, noNamedColours, noRedundantLightDark, numberPrecision, useNesting],
	extends: [resolve(`stylelint-config-property-sort-order-smacss`), resolve(`stylelint-config-standard`)],
	ignoreFiles: [`**/*.{js,jsx,ts,tsx,cjs,mjs,json}`, `**/dist/**`, `**/build/**`, `**/*.generated.css`],
	rules: {
		'at-rule-empty-line-before': `always`,
		'at-rule-no-unknown': [
			true,
			{
				ignoreAtRules: [`include`, `mixin`, `import`],
			},
		],
		'at-rule-prelude-no-invalid': [true, { ignoreAtRules: [`include`, `mixin`] }],
		'color-hex-length': `long`,
		'color-no-invalid-hex': true,
		'comment-empty-line-before': `always`,
		'custom-property-pattern': null,
		'toolkit/nesting-ampersand': true,
		'toolkit/no-named-colours': true,
		'toolkit/number-precision': true,
		'toolkit/use-nesting': true,
		'toolkit/no-redundant-light-dark': true,
		'declaration-block-no-duplicate-properties': [
			true,
			{
				ignore: [`consecutive-duplicates`],
			},
		],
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
		// postcss-advanced-variables ($blue) and @mixin blocks aren't standard CSS, so these can't read them
		'declaration-property-value-no-unknown': null,
		'value-no-invalid': null,
		'function-url-no-scheme-relative': true,
		'import-notation': null,
		'length-zero-no-unit': true,
		'no-descending-specificity': null,
		'no-invalid-position-at-import-rule': null,
		'nesting-selector-no-missing-scoping-root': [
			true,
			{ ignoreAtRules: [`mixin`] },
		],
		'order/order': [`custom-properties`, `declarations`],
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
		'selector-pseudo-class-no-unknown': [
			true,
			{
				ignorePseudoClasses: [`global`],
			},
		],
		'selector-type-no-unknown': true,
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
