import { describe, expect, it } from 'vitest';
import { contrast, contrastPairs, flavourCss, flavours, inherit, resolveFlavour, textOn, THEMES } from '../src/index.js';

describe(`contrast`, () => {
	it(`matches the WCAG extremes`, () => {
		expect(contrast(`#000000`, `#ffffff`)).toBeCloseTo(21);
		expect(contrast(`#fff`, `#ffffff`)).toBe(1);
	});

	it(`picks the more readable text colour`, () => {
		expect(textOn(`#ffce03`)).toBe(`#0d0d0d`);
		expect(textOn(`#364c93`)).toBe(`#ffffff`);
	});

	it(`rejects anything that isn't hex`, () => {
		expect(() => contrast(`red`, `#ffffff`)).toThrow(/hex/);
	});
});

describe.each(Object.keys(flavours))(`%s`, (name) => {
	const flavour = resolveFlavour(name);

	it.each(THEMES)(`is readable in the %s theme`, (theme) => {
		const failures = contrastPairs(flavour[theme]).filter(({ ratio }) => ratio < flavour.contrast);
		expect(failures).toEqual([]);
	});

	it.each(THEMES)(`has visible form control edges in the %s theme`, (theme) => {
		const { input_border: edge, surface_bg: surface, page_bg: page } = flavour[theme];
		expect(Math.min(contrast(edge, surface), contrast(edge, page))).toBeGreaterThanOrEqual(3);
	});

	it(`defines every variable it uses`, () => {
		const css = flavourCss(name);
		for (const [, used] of css.matchAll(/var\(--(\w+)\)/g)) expect(css).toContain(`--${used}:`);
		expect(css).not.toMatch(/undefined|NaN/);
	});
});

describe(`inherit`, () => {
	it(`keeps the parent's values unless overridden`, () => {
		const wishlist = inherit(`wishlist`);
		expect(wishlist.shape.button_fill).toBe(`gradient`);
		expect(wishlist.palette.green).toEqual({ base: `#64ad66`, light: `#275942`, dark: `#64ad66` });
	});

	it(`reports unknown flavours and loops`, () => {
		expect(() => inherit(`nope`)).toThrow(/Unknown flavour/);
		expect(() => inherit(`a`, { a: { extends: `b` }, b: { extends: `a` } })).toThrow(/loop/);
	});
});
