import { describe, expect, it } from 'vitest';
import { flavours } from '@amykapernick/tokens';
import { columnsFor, get, levelOf, matches, pairsFor, problemsIn, usesOf, withValue } from '../src/editor/logic.js';

describe(`withValue`, () => {
	it(`sets without changing the original`, () => {
		const before = { a: { b: 1 } };
		expect(withValue(before, [`a`, `c`], 2)).toEqual({ a: { b: 1, c: 2 } });
		expect(before).toEqual({ a: { b: 1 } });
	});

	it(`removes empty values, and what they leave empty`, () => {
		expect(withValue({ a: { b: { c: 1 } }, d: 1 }, [`a`, `b`, `c`], ``)).toEqual({ d: 1 });
		expect(get({}, [`a`, `b`])).toBeUndefined();
	});
});

it(`has a column for each flavour and theme, with nothing below AAA`, () => {
	const columns = columnsFor(flavours, Object.keys(flavours), [`light`, `dark`]);
	expect(columns).toHaveLength(Object.keys(flavours).length * 2);
	expect(problemsIn(columns)).toEqual([]);
	expect(pairsFor(columns[0], `link`).map(({ ground }) => ground).sort()).toEqual([`page_bg`, `raised_bg`, `surface_bg`]);
});

it(`reports an override that can't be read`, () => {
	const bad = withValue(flavours, [`joey`, `overrides`, `light`, `link`], `#ffce03`);
	const [worst] = problemsIn(columnsFor(bad, [`joey`], [`light`]));
	expect(worst).toMatchObject({ name: `joey`, theme: `light`, text: `link` });
	expect(levelOf(worst.ratio)).toBe(`fails AA`);
});

it(`finds what uses a colour, and matches words in any order`, () => {
	expect(usesOf(flavours, `aim_blue`)).toEqual([`aimhigher`]);
	expect(matches(`button primary`, `prim butt`)).toBe(true);
	expect(matches(`button`, ``)).toBe(true);
	expect(matches(`button`, `card`)).toBe(false);
});
