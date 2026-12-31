import { describe, expect, it } from 'vitest';
import { components, resolveValue, families, familiesOf, fontsCss, contrast, contrastPairs, distance, flavourCss, flavours, hues, inherit, mixOklab, nearest, resolveAccent, resolveFlavour, TARGET, textOn, THEMES, validateFlavours } from '../src/index.js';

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

describe(`oklab`, () => {
	it(`measures difference`, () => {
		expect(distance(`#364c93`, `#364c93`)).toBe(0);
		expect(distance(`#000000`, `#ffffff`)).toBeCloseTo(1, 3);
	});

	it(`mixes like color-mix(in oklab)`, () => {
		expect(mixOklab(`#ff0000`, `#0000ff`, 0)).toBe(`#ff0000`);
		expect(mixOklab(`#000000`, `#ffffff`, 0.5)).toBe(`#636363`);
	});

	it(`finds the nearest palette shade`, () => {
		expect(nearest(`#374d94`, hues)[0]).toMatchObject({ hue: `navy`, value: `#364c93` });
	});
});

describe.each(Object.keys(flavours))(`%s`, (name) => {
	const flavour = resolveFlavour(name);

	it.each(THEMES)(`is AAA readable in the %s theme`, (theme) => {
		const failures = contrastPairs(flavour[theme]).filter(({ ratio }) => ratio < TARGET);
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

describe(`fonts`, () => {
	it.each(Object.keys(flavours))(`%s only uses fonts that are here`, (name) => {
		expect(familiesOf(resolveFlavour(name)).filter((family) => !families[family])).toEqual([]);
	});

	it(`imports each weight`, () => {
		expect(fontsCss([`Caveat`, `Not here`])).toContain(`@import '@fontsource/caveat/700.css';`);
	});
});

describe(`overrides`, () => {
	const using = (overrides) => ({ ...flavours, joey: { ...flavours.joey, overrides } });

	it(`replace a token in one theme`, () => {
		const joey = resolveFlavour(`joey`, using({ dark: { link: `navy/dark` } }));
		expect(joey.dark.link).toBe(`#7294fa`);
		expect(joey.light.link).toBe(resolveFlavour(`joey`).light.link);
	});

	it.each([[`#FFFFFF`, `#ffffff`], [`navy/base`, `#364c93`], [`mix(#000000, #ffffff, 50%)`, `#636363`]])(`%s`, (value, expected) => {
		expect(resolveValue(value, resolveFlavour(`joey`) && inherit(`joey`).palette)).toBe(expected);
	});

	it.each([[{ light: { nope: `#ffffff` } }], [{ light: { link: `red` } }], [{ light: { link: `mix(#000000, #ffffff, 900%)` } }], [{ sepia: {} }]])(`rejects %j`, (overrides) => {
		expect(validateFlavours(using(overrides))).not.toEqual([]);
	});
});

it(`components only use tokens that exist`, () => {
	const tokens = resolveFlavour(`amyskapers`).light;
	for (const variants of Object.values(components)) for (const { slots } of variants) for (const token of Object.values(slots)) expect(tokens).toHaveProperty(token);
});

describe(`accents`, () => {
	const { accents } = resolveFlavour(`joey`);

	it.each(accents)(`%s is AAA readable`, (accent) => {
		const base = resolveFlavour(`joey`);
		const changes = resolveAccent(`joey`, accent);
		for (const theme of THEMES) {
			expect(contrastPairs({ ...base[theme], ...changes[theme] }).filter(({ ratio }) => ratio < TARGET)).toEqual([]);
		}
	});

	it(`are in the stylesheet`, () => {
		for (const accent of accents) expect(flavourCss(`joey`)).toContain(`[data-flavour='joey'][data-accent='${accent}']`);
	});
});

describe(`inherit`, () => {
	const all = { ...flavours, cousin: { label: `Cousin`, extends: `family` } };

	it(`keeps the parent's values unless overridden`, () => {
		expect(inherit(`cousin`, all).shape.button_fill).toBe(`gradient`);
		expect(inherit(`cousin`, all).palette.green.light).toBe(`#275942`);
		expect(inherit(`family`).fonts.main).toBe(inherit(`amyskapers`).fonts.main);
	});

	it(`reports unknown flavours and loops`, () => {
		expect(() => inherit(`nope`)).toThrow(/Unknown flavour/);
		expect(() => inherit(`a`, { a: { extends: `b` }, b: { extends: `a` } })).toThrow(/loop/);
	});
});

describe(`validateFlavours`, () => {
	const withJoey = (change) => ({ ...flavours, joey: { ...flavours.joey, ...change } });

	it(`accepts the real flavours`, () => expect(validateFlavours(flavours)).toEqual([]));

	it.each([
		[`a missing base`, { joey: { label: `Joey` } }],
		[`a name that isn't safe in a selector`, { ...flavours, [`a']{}`]: { label: `x` } }],
		[`an unknown hue`, withJoey({ roles: { primary: `beige` } })],
		[`an unknown role`, withJoey({ roles: { banner: `navy` } })],
		[`a colour that isn't hex`, withJoey({ roles: { light: { page: `red` } } })],
		[`CSS that breaks out of its declaration`, withJoey({ shape: { radius: `0; } body { display: none` } })],
		[`a font that loads something`, withJoey({ fonts: { main: `url(https://example.com)` } })],
		[`an unknown field`, withJoey({ extra: 1 })],
		[`an inheritance loop`, withJoey({ extends: `joey` })],
		[`an icon role with spaces`, withJoey({ icons: { 'close button': `line/x` } })],
		[`an icon that isn't a library id`, withJoey({ icons: { close: `../x.svg` } })],
	])(`rejects %s`, (_, value) => expect(validateFlavours(value)).not.toEqual([]));

	it(`accepts icon roles, which flavours inherit`, () => {
		const all = { ...withJoey({ icons: { menu: `line/burger` } }), amyskapers: { ...flavours.amyskapers, icons: { close: `line/x` } } };
		expect(validateFlavours(all)).toEqual([]);
		expect(inherit(`joey`, all).icons).toEqual({ close: `line/x`, menu: `line/burger` });
	});
});
