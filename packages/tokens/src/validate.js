import { hues } from './data.js';
import { resolveAccent, resolveFlavour, BASE } from './resolve.js';

export const ROLES = [`primary`, `accent`, `heading`, `subheading`, `link`, `success`, `warning`, `error`, `info`];
export const SHAPES = [`radius`, `button_radius`, `border_width`, `shadow`, `shadow_popover`, `heading_transform`, `heading_weight`, `button_transform`, `button_fill`];
const SURFACES = [`page`, `surface`, `text`, `muted`, `border`];
export const FONTS = [`main`, `heading`, `display`, `code`];
const FIELDS = [`label`, `extends`, `contrast`, `palette`, `roles`, `accents`, `fonts`, `icons`, `shape`, `overrides`];
const ICON_ROLE = /^[a-z][a-z0-9-]*$/;
// An icon in the icon library: its set, any folders, then its name
const ICON_ID = /^[a-z0-9-]+(\/[a-z0-9-]+)+$/;
const NAME = /^[a-z][a-z0-9_]*$/;
const HEX = /^#[0-9a-f]{6}$/i;

// Values are written straight into CSS, so nothing that could end a declaration or load a file
const safeCss = (value) => typeof value === `string` && value.trim() !== `` && !/[;{}<>\\@]|url\(|\/\*/i.test(value);

/** Problems with a set of flavours, as sentences. Empty if they're fine */
export const validateFlavours = (all) => {
	if (!all || typeof all !== `object` || Array.isArray(all)) return [`Flavours must be an object`];
	const problems = [];
	if (!all[BASE]) problems.push(`The base flavour, ${BASE}, is missing`);

	for (const [name, flavour] of Object.entries(all)) {
		const fail = (message) => problems.push(`${name}: ${message}`);
		const keys = (object, allowed, where) => {
			for (const key of Object.keys(object ?? {})) if (!allowed.includes(key)) fail(`unknown ${where} "${key}"`);
		};
		if (!NAME.test(name)) { fail(`names are lowercase letters, numbers and underscores`); continue; }
		if (!flavour || typeof flavour !== `object`) { fail(`must be an object`); continue; }
		keys(flavour, FIELDS, `field`);
		if (!safeCss(flavour.label)) fail(`needs a label`);
		if (flavour.contrast !== undefined && !(flavour.contrast >= 4.5 && flavour.contrast <= 21)) fail(`contrast must be 4.5 (AA) or more`);

		const { light, dark, ...jobs } = flavour.roles ?? {};
		keys(jobs, ROLES, `role`);
		for (const [theme, surfaces] of Object.entries({ light, dark })) {
			keys(surfaces, SURFACES, `${theme} surface`);
			for (const [key, value] of Object.entries(surfaces ?? {})) if (!HEX.test(value)) fail(`${theme} ${key} must be a hex colour`);
		}
		for (const [hue, shades] of Object.entries(flavour.palette ?? {})) {
			if (!NAME.test(hue)) fail(`"${hue}" isn't a valid colour name`);
			keys(shades, [`base`, `light`, `dark`], `${hue} shade`);
			for (const value of Object.values(shades ?? {})) if (!HEX.test(value)) fail(`${hue} must use hex colours`);
			if (!hues[hue] && Object.keys(shades ?? {}).length < 3 && !all[flavour.extends]?.palette?.[hue]) fail(`new colour ${hue} needs base, light and dark`);
		}
		keys(flavour.overrides, [`light`, `dark`], `override theme`);
		keys(flavour.fonts, FONTS, `font`);
		keys(flavour.shape, SHAPES, `shape`);
		for (const [role, id] of Object.entries(flavour.icons ?? {})) {
			if (!ICON_ROLE.test(role)) fail(`icon roles are lowercase letters, numbers and hyphens, not "${role}"`);
			if (typeof id !== `string` || !ICON_ID.test(id)) fail(`the ${role} icon must be an icon library id like set/name`);
		}
		for (const value of [...Object.values(flavour.fonts ?? {}), ...Object.values(flavour.shape ?? {})]) {
			if (!safeCss(value)) fail(`"${value}" isn't a CSS value that can be used here`);
		}
	}
	if (problems.length) return problems;

	// Everything's well formed, so check it resolves: hues exist, no loops, colours can be made readable
	for (const name of Object.keys(all)) {
		try {
			for (const accent of resolveFlavour(name, all).accents) resolveAccent(name, accent, all);
		}
		catch (error) { problems.push(`${name}: ${error.message}`); }
	}
	return problems;
};
