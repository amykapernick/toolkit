import { hues, neutrals } from './palette.js';
import { contrast, mix, readable, textOn } from './colour.js';
import { flavours as defaultFlavours } from './flavours.js';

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
	const parentName = flavour.extends === undefined ? `kapers` : flavour.extends;
	if (!parentName) return { contrast: 4.5, ...flavour, name, palette: mergeHues(hues, flavour.palette) };
	const parent = inherit(parentName, all, [...seen, name]);
	return {
		...parent,
		...flavour,
		name,
		palette: mergeHues(parent.palette, flavour.palette),
		fonts: { ...parent.fonts, ...flavour.fonts },
		shape: { ...parent.shape, ...flavour.shape },
		roles: {
			...parent.roles,
			...flavour.roles,
			light: { ...parent.roles.light, ...flavour.roles?.light },
			dark: { ...parent.roles.dark, ...flavour.roles?.dark },
		},
	};
};

const colourTokens = (flavour, theme) => {
	const { roles, palette, contrast: ratio } = flavour;
	const { page, surface, text, muted, border } = roles[theme];
	const towards = theme === `light` ? neutrals.black : neutrals.white;
	const raised = mix(surface, theme === `light` ? page : neutrals.white, theme === `light` ? 0.4 : 0.06);
	const grounds = [page, surface, raised];
	const ink = (role) => readable(palette[roles[role]][theme], { against: grounds, towards, ratio });
	// A fill that its own text colour can be read on
	const fill = (hue) => {
		const colour = palette[hue][theme];
		const on = textOn(colour);
		return readable(colour, { against: [on], towards: on === neutrals.white ? neutrals.black : neutrals.white, ratio });
	};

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
		primary: fill(roles.primary),
		primary_ink: ink(`primary`),
		accent_fill: palette[roles.accent].base,
	};
	tokens.primary_text = textOn(tokens.primary);
	tokens.accent_text = textOn(tokens.accent_fill);

	for (const status of STATUSES) {
		const hue = palette[roles[status]][theme];
		const bg = mix(surface, hue, theme === `light` ? 0.1 : 0.16);
		tokens[`${status}_bg`] = bg;
		tokens[status] = fill(roles[status]);
		tokens[`${status}_text`] = textOn(tokens[status]);
		tokens[`${status}_ink`] = readable(hue, { against: [...grounds, bg], towards, ratio });
	}

	for (const [name, shades] of Object.entries(palette)) {
		tokens[name] = fill(name);
		tokens[`${name}_text`] = textOn(tokens[name]);
		tokens[`${name}_base`] = shades.base;
	}
	return tokens;
};

/** Every token for a flavour: colours per theme, plus fonts and shape */
export const resolveFlavour = (name, all = defaultFlavours) => {
	const flavour = inherit(name, all);
	return {
		name,
		label: flavour.label,
		source: flavour.source,
		contrast: flavour.contrast,
		light: colourTokens(flavour, `light`),
		dark: colourTokens(flavour, `dark`),
		fonts: { display: flavour.fonts.heading, ...flavour.fonts },
		shape: flavour.shape,
	};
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
