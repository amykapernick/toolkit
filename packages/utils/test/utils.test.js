import { afterEach, describe, expect, it } from 'vitest';
import { createSlugger, errorText, fillPlaceholders, formatCurrency, formatDuration, getTheme, initials, nextIndex, nextSort, pageNumbers, percent, slugify, sortRows } from '../src/index.ts';

describe(`format`, () => {
	it(`formats money and durations`, () => {
		expect(formatCurrency(12.5)).toBe(`$12.50`);
		expect(formatDuration(75)).toBe(`1m 15s`);
		expect(formatDuration(3900)).toBe(`1h 05m`);
	});

	it(`explains network errors and survives odd values`, () => {
		expect(errorText(new TypeError(`Failed to fetch`))).toMatch(/connection/);
		expect(errorText(null)).toBe(`null`);
		expect(errorText({ message: `Nope` })).toBe(`Nope`);
	});
});

describe(`markdown`, () => {
	it(`slugs text`, () => expect(slugify(` Café & Crème! `)).toBe(`cafe-creme`));

	it(`keeps slugs unique, even against a real "-2" heading`, () => {
		const slug = createSlugger();
		expect([slug(`A 2`), slug(`A`), slug(`A`)]).toEqual([`a-2`, `a`, `a-3`]);
	});

	it(`leaves unknown and inherited placeholder names alone`, () => {
		expect(fillPlaceholders(`{{a}} {{b}} {{toString}}`, { a: `x` })).toBe(`x {{b}} {{toString}}`);
	});
});

describe(`ui`, () => {
	it(`wraps tabs`, () => {
		expect(nextIndex(`ArrowLeft`, 0, 3)).toBe(2);
		expect(nextIndex(`ArrowRight`, 2, 3)).toBe(0);
		expect(nextIndex(`a`, 1, 3)).toBeNull();
	});

	it(`collapses long page lists`, () => {
		expect(pageNumbers(1, 3)).toEqual([1, 2, 3]);
		expect(pageNumbers(1, 86)).toEqual([1, 2, 3, 4, 5, null, 86]);
		expect(pageNumbers(40, 86)).toEqual([1, null, 39, 40, 41, null, 86]);
		expect(pageNumbers(86, 86)).toEqual([1, null, 82, 83, 84, 85, 86]);
	});
});

describe(`theme`, () => {
	afterEach(() => { delete globalThis.window; });
	it(`falls back to light on the server`, () => expect(getTheme()).toBe(`light`));
});

describe(`tables`, () => {
	const rows = [{ name: `b`, cost: `$10` }, { name: `a`, cost: `$9` }];

	it(`sorts without changing the original`, () => {
		expect(sortRows(rows, { key: `name`, direction: `ascending` }).map(({ name }) => name)).toEqual([`a`, `b`]);
		expect(sortRows(rows, { key: `cost`, direction: `descending` }).map(({ cost }) => cost)).toEqual([`$10`, `$9`]);
		expect(sortRows([{ n: 10 }, { n: -2 }, { n: 1.5 }], { key: `n`, direction: `ascending` }).map(({ n }) => n)).toEqual([-2, 1.5, 10]);
		expect(rows[0].name).toBe(`b`);
		expect(sortRows(rows, null)).toBe(rows);
	});

	it(`goes ascending, then descending`, () => {
		const first = nextSort(`name`);
		expect(first.direction).toBe(`ascending`);
		expect(nextSort(`name`, first).direction).toBe(`descending`);
		expect(nextSort(`cost`, first).direction).toBe(`ascending`);
	});
});

it.each([[`Alex Lee`, `AL`], [`alex`, `A`], [`Alex de la Lee`, `AL`], [` `, ``]])(`initials of "%s"`, (name, expected) => expect(initials(name)).toBe(expected));

it.each([[3, 5, 60], [9, 5, 100], [-1, 5, 0], [1, 0, 0]])(`%d of %d is %d%%`, (value, max, expected) => expect(percent(value, max)).toBe(expected));
