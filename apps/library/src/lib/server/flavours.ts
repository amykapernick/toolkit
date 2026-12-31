// The toolkit's flavours. Their icon roles are saved in flavours.json, which is public, so only icon ids
// go there, never the SVGs. Brands and projects are private and live in library.json instead
import { readFileSync, renameSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { inherit, validateFlavours } from '@amykapernick/tokens';

type Flavour = {
	label: string;
	extends?: string;
	fonts?: Record<string, string>;
	icons?: Record<string, string>;
};

// The app runs from apps/library in the toolkit, in development and as a service
const file = () =>
	process.env.TOOLKIT_FLAVOURS ||
	resolve(process.cwd(), `../../packages/tokens/src/flavours.json`);

export const readFlavours = (): Record<string, Flavour> =>
	JSON.parse(readFileSync(file(), `utf8`));

/** A flavour with what it inherits, and which of its icons are its own rather than inherited */
export const resolvedFlavour = (name: string) => {
	const all = readFlavours();
	if (!all[name]) return null;
	const { label, fonts, icons } = inherit(name, all as never) as Flavour;
	return {
		name,
		label,
		parent: name === `amyskapers` ? null : (all[name].extends ?? `amyskapers`),
		fonts: fonts ?? {},
		icons: icons ?? {},
		ownIcons: all[name].icons ?? {},
	};
};

/** Reads the file again just before changing it, so an edit from the flavour editor isn't lost */
export const updateFlavour = (name: string, change: (flavour: Flavour) => void) => {
	const all = readFlavours();
	if (!all[name]) throw new Error(`There's no flavour called ${name}`);
	change(all[name]);
	if (all[name].icons && !Object.keys(all[name].icons).length) delete all[name].icons;
	const problems = validateFlavours(all);
	if (problems.length) throw new Error(problems.join(`. `));
	writeFileSync(`${file()}.tmp`, `${JSON.stringify(all, null, `\t`)}\n`);
	renameSync(`${file()}.tmp`, file());
};

/** First family in a font stack, without quotes */
export const firstFamily = (stack = ``) =>
	stack.split(`,`)[0].trim().replace(/^['"]|['"]$/g, ``);

/** The stack with its first family swapped, keeping the fallbacks */
export const withFamily = (stack: string, family: string) => {
	const rest = stack.split(`,`).slice(1).map((part) => part.trim());
	return [/\s/.test(family) ? `'${family}'` : family, ...(rest.length ? rest : [`system-ui`, `sans-serif`])].join(`, `);
};
