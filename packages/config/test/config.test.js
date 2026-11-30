import postcss from 'postcss';
import stylelint from 'stylelint';
import { ESLint } from 'eslint';
import { HtmlValidate } from 'html-validate';
import { describe, expect, it } from 'vitest';
import astro from '../eslint/astro.mjs';
import base from '../eslint/index.mjs';
import react from '../eslint/react.mjs';
import svelte from '../eslint/svelte.mjs';
import htmlConfig from '../html-validate.json' with { type: 'json' };
import postcssConfig, { formatVariables } from '../postcss.mjs';
import stylelintConfig from '../stylelint/index.mjs';

const lint = async (config, filePath, code) => {
	const [result] = await new ESLint({ overrideConfigFile: true, overrideConfig: config }).lintText(code, { filePath });
	return result.messages.map(({ ruleId, message }) => ruleId ?? message);
};
const style = async (code) => (await stylelint.lint({ code, config: stylelintConfig })).results[0].warnings.map(({ rule }) => rule);

describe(`eslint`, () => {
	it(`has my style`, async () => {
		expect(await lint(base, `a.js`, `export const a = \`b\`;\n`)).toEqual([]);
		expect(await lint(base, `a.js`, `export const a = 'b';\n`)).toContain(`@stylistic/quotes`);
		expect(await lint(base, `a.ts`, `import { A } from 'a';\nexport const b: A = 1;\n`)).toContain(`@typescript-eslint/consistent-type-imports`);
	});

	it.each([
		[`react`, react, `a.jsx`, `export const A = () => <div onClick={() => {}}>Hi</div>;\n`, /jsx-a11y/],
		[`astro`, astro, `a.astro`, `---\n---\n\n<img src="a.png" />\n`, /alt-text/],
		[`svelte`, svelte, `a.svelte`, `<img src="a.png" />\n`, /valid-compile/],
	])(`%s has accessibility rules`, async (_, config, file, code, rule) => {
		expect((await lint(config, file, code)).join()).toMatch(rule);
	});
});

describe(`stylelint`, () => {
	it(`allows my mixins, variables and CSS Modules`, async () => {
		expect(await style(`@mixin a {\n\tcolor: $blue;\n}\n\n.b {\n\tcomposes: c;\n\tcolor: rgba($blue, 0.5);\n\n\t&:hover {\n\t\tcolor: $blue;\n\t}\n}\n`)).toEqual([]);
	});

	it.each([
		[`color-named`, `.a {\n\tcolor: red;\n}\n`],
		[`declaration-no-important`, `.a {\n\tcolor: #ffffff !important;\n}\n`],
		[`toolkit/no-redundant-light-dark`, `.a {\n\tcolor: light-dark(#ffffff, #ffffff);\n}\n`],
	])(`%s`, async (rule, code) => expect(await style(code)).toContain(rule));
});

describe(`postcss`, () => {
	it(`handles variables, mixins, rgba and nesting together`, async () => {
		const { plugins } = postcssConfig({ variables: { navy: `#364c93`, brand: `@navy` } });
		const { css } = await postcss(plugins).process(`@mixin a($c: $brand) { color: $c; }\n.b { @include a; &:hover { background: rgba($brand, 0.5); } }`, { from: undefined });
		expect(css).toMatch(/\.b \{[^}]*color: #364c93/);
		expect(css).toMatch(/\.b:hover[^}]*rgba\(54, ?76, ?147, ?0\.5\)/);
	});

	it(`follows chains, and reports missing names and loops`, () => {
		const source = { a: `@b`, b: `@c`, c: `#fff` };
		expect(formatVariables(source)).toEqual({ a: `#fff`, b: `#fff`, c: `#fff` });
		expect(source.a).toBe(`@b`);
		expect(() => formatVariables({ a: `@nope` })).toThrow(/doesn't exist/);
		expect(() => formatVariables({ a: `@b`, b: `@a` })).toThrow(/loop/);
	});
});

it(`html-validate prefers semantic elements`, async () => {
	const report = await new HtmlValidate(htmlConfig).validateString(`<!doctype html><html lang="en"><head><title>x</title></head><body><main><h1>x</h1><div role="button" tabindex="0">Hi</div></main></body></html>`);
	expect(report.results[0]?.messages.map(({ ruleId }) => ruleId)).toContain(`prefer-native-element`);
});
