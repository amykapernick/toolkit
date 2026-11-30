import postcss from 'postcss';
import stylelint from 'stylelint';
import { ESLint } from 'eslint';
import { HtmlValidate } from 'html-validate';
import { describe, expect, it } from 'vitest';
import astro from '../eslint.astro.config.mjs';
import base from '../eslint.config.mjs';
import react from '../eslint.react.config.mjs';
import svelte from '../eslint.svelte.config.mjs';
import htmlConfig from '../html-validate.config.mjs';
import postcssConfig, { formatVariables } from '../postcss.config.mjs';
import stylelintAstro from '../stylelint.astro.config.mjs';
import stylelintConfig from '../stylelint.config.mjs';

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
		expect((await lint([...base, ...config], file, code)).join()).toMatch(rule);
	});
});

describe(`stylelint`, () => {
	it(`allows my mixins, variables and CSS Modules`, async () => {
		expect(await style(`@mixin a {\n\tcolor: $blue;\n}\n\n.b {\n\tcomposes: c;\n\tcolor: rgba($blue, 0.5);\n\n\t&:hover {\n\t\tcolor: $blue;\n\t}\n}\n`)).toEqual([]);
	});

	it.each([
		[`toolkit/no-named-colours`, `.a {\n\tcolor: red;\n}\n`],
		[`declaration-no-important`, `.a {\n\tcolor: #ffffff !important;\n}\n`],
		[`toolkit/no-redundant-light-dark`, `.a {\n\tcolor: light-dark(#ffffff, #ffffff);\n}\n`],
	])(`%s`, async (rule, code) => expect(await style(code)).toContain(rule));
});

describe(`use-nesting`, () => {
	it.each([`.a {\n\tcolor: #ffffff;\n}\n\n.a:hover {\n\tcolor: #000000;\n}\n`, `.a {\n\tcolor: #ffffff;\n}\n\n.a .b {\n\tcolor: #000000;\n}\n`])(`catches %j`, async (code) => {
		expect(await style(code)).toContain(`toolkit/use-nesting`);
	});

	it.each([`.a {\n\tcolor: #ffffff;\n}\n\n.ab {\n\tcolor: #000000;\n}\n`, `.a,\n.c {\n\tcolor: #ffffff;\n}\n\n.a:hover {\n\tcolor: #000000;\n}\n`])(`allows %j`, async (code) => {
		expect(await style(code)).not.toContain(`toolkit/use-nesting`);
	});
});

describe(`fixes`, () => {
	const fixed = async (code) => (await stylelint.lint({ code, config: stylelintConfig, fix: true })).code;

	it.each([
		[`.a {\n\tcolor: red;\n}\n`, /color: #ff0000;/],
		[`.a {\n\tbackground: linear-gradient(White, transparent);\n}\n`, /linear-gradient\(#ffffff, transparent\)/],
		[`.a {\n\twidth: 33.33333%;\n}\n`, /width: 33\.333%;/],
		[`.a {\n\tcolor: #ffffff;\n}\n\n.a:hover {\n\tcolor: #000000;\n}\n`, /^\.a \{[^}]*&:hover \{/],
		[`.a {\n\tcolor: #ffffff;\n}\n\n.a .b,\n.a > .c {\n\tcolor: #000000;\n}\n`, /& \.b,\s*& > \.c \{/],
		[`.a {\n\tcolor: #ffffff;\n\n\t.b {\n\t\tcolor: #000000;\n\t}\n}\n`, /& \.b \{/],
		[`.a {\n\tcolor: #ffffff;\n\tdisplay: block;\n}\n`, /display: block;\s*color/],
	])(`%j`, async (code, expected) => {
		const result = await fixed(code);
		expect(result).toMatch(expected);
		expect(await fixed(result)).toBe(result);
	});

	it.each([`.a {\n\tanimation-name: red;\n}\n`, `.a {\n\tbackground: url("red.png");\n}\n`, `.a {\n\tcolor: currentcolor;\n}\n`])(`leaves %j`, async (code) => {
		expect(await style(code)).not.toContain(`toolkit/no-named-colours`);
	});

	it(`tidies JavaScript`, async () => {
		const [result] = await new ESLint({ overrideConfigFile: true, overrideConfig: base, fix: true }).lintText(`import { a } from 'b';\nlet c = 'd' + e\nfoo(function () { return { c: c } })\n`, { filePath: `a.js` });
		expect(result.output).toBe(`const c = \`d\${e}\`;\nfoo(() => ({ c }));\n`);
	});
});

it(`stylelint reads Astro files when combined`, async () => {
	const { results } = await stylelint.lint({ code: `<p>Hi</p>\n<style>\n\tp {\n\t\tcolor: red;\n\t}\n</style>\n`, codeFilename: `a.astro`, config: { extends: [stylelintConfig, stylelintAstro] } });
	expect(results[0].warnings.map(({ rule }) => rule)).toContain(`toolkit/no-named-colours`);
});

describe(`postcss`, () => {
	it(`handles variables, mixins and nesting together`, async () => {
		const { plugins } = postcssConfig({ variables: { navy: `#364c93`, brand: `@navy` } });
		const { css } = await postcss(plugins).process(`@mixin a($c: $brand) { color: $c; }\n.b { @include a; &:hover { background: rgb(from $brand r g b / 50%); } }`, { from: undefined });
		expect(css).toMatch(/\.b \{[^}]*color: #364c93/);
		expect(css).toMatch(/\.b:hover[^}]*rgb\(from #364c93 r g b \/ 50%\)/);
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
