import { afterEach, describe, expect, it } from 'vitest';
import { createSlugger, errorText, fillPlaceholders, formatCurrency, formatDuration, getTheme, nextIndex, pageNumbers, slugify, tableOfContents, videoEmbed } from '../src/index.ts';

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

describe(`videoEmbed`, () => {
	it.each([
		[`https://www.youtube.com/watch?t=3&v=abc-1_2`, `youtube`, `abc-1_2`],
		[`https://youtu.be/abc`, `youtube`, `abc`],
		[`https://vimeo.com/123`, `vimeo`, `123`],
	])(`%s`, (url, provider, id) => {
		expect(videoEmbed(url)).toMatchObject({ provider });
		expect(videoEmbed(url).embedUrl).toMatch(new RegExp(`/${id}$`));
	});

	it(`ignores other sites`, () => expect(videoEmbed(`https://example.com/watch?v=abc`)).toBeNull());
});

it(`groups headings, skipping an h3 with no h2`, () => {
	const heading = (text, depth) => ({ text, depth, slug: text });
	expect(tableOfContents([heading(`x`, 3), heading(`a`, 2), heading(`b`, 3)]))
		.toEqual([{ heading: `a`, link: `a`, items: [{ heading: `b`, link: `b` }] }]);
});
