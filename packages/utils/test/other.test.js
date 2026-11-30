import { readFileSync } from 'node:fs';
import postcss from 'postcss';
import { describe, expect, it } from 'vitest';
import postcssConfig from '@amykapernick/config/postcss';
import rehypeFigure from '../rehype/figure.mjs';

const mixins = [`a11y`, `layout`, `text`, `effects`].map((file) => readFileSync(new URL(`../styles/mixins/${file}.css`, import.meta.url), `utf8`)).join(`\n`);
const compile = async (code) => (await postcss(postcssConfig().plugins).process(`${mixins}\n${code}`, { from: undefined })).css;

describe(`mixins`, () => {
	it.each([
		[`sr_only`, /clip-path: inset\(50%\)/],
		[`remove_sr_only`, /position: static/],
		[`block_link`, /\.x::before/],
		[`target_size`, /max\(100%, 44px\)/],
		[`reduced_motion`, /prefers-reduced-motion/],
		[`container_spacing`, /calc\(50vw - \(70em \/ 2\)\)/],
		[`auto_grid(20rem)`, /minmax\(min\(100%, 20rem\), 1fr\)/],
		[`subtitle`, /var\(--text_secondary\)/],
		[`clamp_lines(4)`, /-webkit-line-clamp: 4/],
		[`wavy_underline(#cb5699)`, /wavy #cb5699/],
		[`offset_shadow`, /var\(--accent_fill\)/],
	])(`%s`, async (include, expected) => {
		const css = await compile(`.x { @include ${include}; }`);
		expect(css).toMatch(expected);
		expect(css).not.toMatch(/\$|@include|@mixin/);
	});
});

describe(`rehypeFigure`, () => {
	const element = (tagName, properties = {}, ...children) => ({ type: `element`, tagName, properties, children });
	const run = (...children) => {
		const tree = { type: `root`, children };
		rehypeFigure()(tree);
		return tree.children;
	};

	it(`replaces the paragraph and keeps the alt text`, () => {
		const [figure] = run(element(`p`, {}, element(`img`, { alt: `A quokka`, title: `On Rottnest` })));
		expect(figure.tagName).toBe(`figure`);
		expect(figure.children[0].properties).toEqual({ loading: `lazy`, alt: `A quokka` });
		expect(figure.children[1].children[0].value).toBe(`On Rottnest`);
	});

	it(`leaves untitled images, and images among text, alone`, () => {
		const untitled = element(`p`, {}, element(`img`, { alt: `x` }));
		const inline = element(`p`, {}, { type: `text`, value: `Hi ` }, element(`img`, { title: `x` }));
		expect(run(untitled, inline)).toEqual([untitled, inline]);
	});
});
