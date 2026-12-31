import { contrast, mix, readable, textOn } from './colour.js';
import { resolveValue } from './value.js';
import { flavours as defaultFlavours, hues, neutrals } from './data.js';

// The base flavour, and the contrast every flavour aims for (WCAG AAA). AA, 4.5, is the minimum
export const BASE = `amyskapers`;
export const TARGET = 7;
export const MINIMUM = 4.5;
export const THEMES = [`light`, `dark`];
export const STATUSES = [`success`, `warning`, `error`, `info`];

const mergeHues = (base, extra = {}) => {
	const merged = { ...base };
	for (const [name, value] of Object.entries(extra)) {
		merged[name] = { ...merged[name], ...value };
	}
	return merged;
};

/** A flavour with everything it extends filled in */
export const inherit = (name, all = defaultFlavours, seen = []) => {
	const flavour = all[name];
	if (!flavour) throw new Error(`Unknown flavour "${name}". Use one of: ${Object.keys(all).join(`, `)}`);
	if (seen.includes(name)) throw new Error(`Flavours extend each other in a loop: ${[...seen, name].join(` → `)}`);
	const parentName = name === BASE ? null : flavour.extends ?? BASE;
	if (!parentName) return { contrast: TARGET, ...flavour, name, palette: mergeHues(hues, flavour.palette) };
	const parent = inherit(parentName, all, [...seen, name]);
	return {
		...parent,
		...flavour,
		name,
		accents: flavour.accents ?? [],
		palette: mergeHues(parent.palette, flavour.palette),
		fonts: { ...parent.fonts, ...flavour.fonts },
		icons: { ...parent.icons, ...flavour.icons },
		shape: { ...parent.shape, ...flavour.shape },
		overrides: {
			light: { ...parent.overrides?.light, ...flavour.overrides?.light },
			dark: { ...parent.overrides?.dark, ...flavour.overrides?.dark },
		},
		roles: {
			...parent.roles,
			...flavour.roles,
			light: { ...parent.roles.light, ...flavour.roles?.light },
			dark: { ...parent.roles.dark, ...flavour.roles?.dark },
		},
	};
};

/** The closest colour to a hue that text can be read on, preferring one that needs no change */
export const fillFor = (shades, theme, ratio = TARGET) => {
	const options = [shades[theme], shades.base];
	for (const colour of options) {
		if (contrast(colour, textOn(colour)) >= ratio) return colour;
	}
	const shift = (colour, step) => {
		const on = textOn(colour);
		return { on, mixed: mix(colour, on === neutrals.white ? neutrals.black : neutrals.white, step / 100) };
	};
	for (let step = 1; step <= 100; step += 1) {
		for (const colour of options) {
			const { on, mixed } = shift(colour, step);
			if (contrast(mixed, on) >= ratio) return mixed;
		}
	}
	throw new Error(`No fill of ${shades.base} reaches ${ratio}:1`);
};

const unknownHue = (name) => { throw new Error(`There's no colour called "${name}"`); };

const colourTokens = (flavour, theme) => {
	const { roles, palette, contrast: ratio } = flavour;
	const { page, surface, text, muted, border } = roles[theme];
	const towards = theme === `light` ? neutrals.black : neutrals.white;
	const raised = mix(surface, theme === `light` ? page : neutrals.white, theme === `light` ? 0.4 : 0.06);
	const grounds = [page, surface, raised];
	// `neutral` is the text colour, for flavours that keep headings plain
	const hue = (role) => (roles[role] === `neutral` ? { base: text, light: text, dark: text } : palette[roles[role]] ?? unknownHue(roles[role]));
	const ink = (role) => readable(hue(role)[theme], { against: grounds, towards, ratio });
	const fill = (shades) => fillFor(shades, theme, ratio);

	const tokens = {
		page_bg: page,
		surface_bg: surface,
		raised_bg: raised,
		text_primary: readable(text, { against: grounds, towards, ratio: 7 }),
		text_secondary: readable(muted, { against: grounds, towards, ratio }),
		border,
		// Form control edges need 3:1 (WCAG 1.4.11); decorative borders don't
		input_border: readable(border, { against: grounds, towards, ratio: 3 }),
		input_bg: surface,
		heading: ink(`heading`),
		subheading: ink(`subheading`),
		link: ink(`link`),
		focus: ink(`primary`),
		primary: fill(hue(`primary`)),
		primary_ink: ink(`primary`),
		accent_fill: fill(hue(`accent`)),
	};
	tokens.primary_text = textOn(tokens.primary);
	tokens.accent_text = textOn(tokens.accent_fill);

	for (const status of STATUSES) {
		const shade = hue(status)[theme];
		const bg = mix(surface, shade, theme === `light` ? 0.1 : 0.16);
		tokens[`${status}_bg`] = bg;
		tokens[status] = fill(hue(status));
		tokens[`${status}_text`] = textOn(tokens[status]);
		tokens[`${status}_ink`] = readable(shade, { against: [...grounds, bg], towards, ratio });
	}

	for (const [name, shades] of Object.entries(palette)) {
		tokens[name] = fill(shades);
		tokens[`${name}_text`] = textOn(tokens[name]);
		tokens[`${name}_base`] = shades.base;
	}
	return tokens;
};

/** The tokens for a theme, with the flavour's overrides in place of what was worked out */
const withOverrides = (flavour, theme) => {
	const tokens = colourTokens(flavour, theme);
	for (const [token, value] of Object.entries(flavour.overrides?.[theme] ?? {})) {
		if (!(token in tokens)) throw new Error(`There's no token called "${token}"`);
		tokens[token] = resolveValue(value, flavour.palette);
	}
	return tokens;
};

/** Every token for a flavour: colours per theme, plus fonts and shape */
export const resolveFlavour = (name, all = defaultFlavours) => {
	const flavour = inherit(name, all);
	return {
		name,
		label: flavour.label,
		accents: flavour.accents ?? [],
		contrast: flavour.contrast,
		light: withOverrides(flavour, `light`),
		dark: withOverrides(flavour, `dark`),
		fonts: { display: flavour.fonts.heading, ...flavour.fonts },
		shape: flavour.shape,
	};
};

const ACCENT_TOKENS = [`primary`, `primary_text`, `primary_ink`, `accent_fill`, `accent_text`, `link`, `focus`];

/** The tokens one of a flavour's accents changes */
export const resolveAccent = (name, accent, all = defaultFlavours) => {
	const flavour = inherit(name, all);
	if (!flavour.accents?.includes(accent)) throw new Error(`${name} has no "${accent}" accent`);
	const roles = { ...flavour.roles, primary: accent, accent, link: accent };
	return Object.fromEntries(THEMES.map((theme) => {
		const tokens = colourTokens({ ...flavour, roles }, theme);
		return [theme, Object.fromEntries(ACCENT_TOKENS.map((key) => [key, tokens[key]]))];
	}));
};

/** Text/background pairs that must be readable, used by the tests and the docs site */
export const contrastPairs = (tokens) => {
	const grounds = [`page_bg`, `surface_bg`, `raised_bg`];
	const inks = [`text_primary`, `text_secondary`, `heading`, `subheading`, `link`, `primary_ink`, ...STATUSES.map((s) => `${s}_ink`)];
	return [
		...inks.flatMap((ink) => grounds.map((ground) => [ink, ground])),
		[`primary_text`, `primary`],
		[`accent_text`, `accent_fill`],
		...STATUSES.flatMap((s) => [[`${s}_text`, s], [`${s}_ink`, `${s}_bg`], [`text_primary`, `${s}_bg`]]),
	].map(([text, ground]) => ({ text, ground, ratio: contrast(tokens[text], tokens[ground]) }));
};
