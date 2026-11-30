import { describe, expect, it } from 'vitest';
import { checkGradient } from '../src/gradient.js';
import { checks, comment, detect, remaining } from '../src/manual.js';
import { cacheKey, normalise } from '../src/options.js';
import { summarise } from '../src/reporter.js';
import { samplePosts } from '../src/site.js';

describe(`manual checks`, () => {
	const file = (content, path = `a.astro`) => ({ path, content });
	const ids = (content) => detect([file(content)]).map(({ id }) => id);

	it.each([
		[`dialog`, `<Modal id="x">`], [`dialog`, `<dialog open>`], [`menu`, `<ul role="menu">`], [`menu`, `<button popovertarget="x">`],
		[`live`, `<p role="status">`], [`media`, `<video src="x">`], [`embed`, `<iframe src="x">`], [`image`, `<img alt="">`],
		[`drag`, `<li draggable="true">`], [`form`, `<form>`], [`file`, `<input type="file">`], [`motion`, `.a { animation: x 1s; }`],
		[`shortcut`, `document.addEventListener('keydown', x)`],
	])(`%s: %s`, (id, content) => expect(ids(content)).toContain(id));

	it(`ignores ordinary markup`, () => expect(ids(`<h1>Form and dialog</h1><button>Menu</button>`)).toEqual([]));

	it(`has a section in the checklist for each`, () => {
		expect(new Set(checks.map(({ section }) => section))).toEqual(new Set([`Keyboard`, `Screen reader`, `Media`, `Pointer`, `Forms`, `Visual`]));
	});

	it(`keeps ticks, adds new items unticked and drops ones that no longer apply`, () => {
		const first = comment(detect([file(`<form><img alt="">`)]));
		expect(remaining(first)).toBe(2);
		const ticked = first.replace(/- \[ \] (.*<!-- form -->)/, `- [x] $1`);
		const second = comment(detect([file(`<form><video>`)]), ticked);
		expect(second).toMatch(/- \[x\] .*<!-- form -->/);
		expect(second).toMatch(/- \[ \] .*<!-- media -->/);
		expect(second).not.toContain(`<!-- image -->`);
		expect(remaining(second)).toBe(1);
	});
});

describe(`options`, () => {
	it(`defaults to AA and adds to pa11y's ignore list`, () => {
		const options = normalise({ pa11y: { ignore: [`mine`] } });
		expect(options.level).toBe(`AA`);
		expect(options.pa11y.ignore).toContain(`mine`);
		expect(options.pa11y.ignore.length).toBeGreaterThan(1);
		expect(normalise({ level: `AAA` }).pa11y.standard).toBe(`WCAG2AAA`);
		expect(options.pa11y.standard).toBe(`WCAG2AA`);
	});

	it(`has a different cache key for different pages`, () => {
		expect(cacheKey(normalise({ pages: [`/`] }))).not.toBe(cacheKey(normalise({})));
	});
});

it(`samples the fewest pages that cover every kind of content`, () => {
	const { chosen } = samplePosts([{ path: `a`, features: [`image`] }, { path: `b`, features: [`image`, `table`] }, { path: `c`, features: [] }], 1);
	expect(chosen.map(({ path }) => path)).toEqual([`b`]);
});

it(`groups repeated notes in the summary`, () => {
	const note = { type: `AAA`, description: `Small target\n  a` };
	expect(summarise([note, note, { type: `other`, description: `x` }])).toMatch(/### Below AAA \(1\)\n\n- Small target \(2 times\)/);
	expect(summarise([])).toBe(``);
});

it(`finds a gradient's weakest point`, () => {
	const weakest = (gradient) => JSON.stringify(checkGradient(gradient, `#000000`).weakest?.ratio ?? checkGradient(gradient, `#000000`));
	expect(Number(weakest(`linear-gradient(90deg, #ffffff, #000000)`))).toBeCloseTo(1);
	expect(Number(weakest(`linear-gradient(90deg, #ffffff, #ffffff)`))).toBeCloseTo(21);
});
