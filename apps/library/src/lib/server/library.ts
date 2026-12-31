// The library is a folder anywhere (OneDrive, a NAS, a synced folder): SVGs in icons/<set>/, fonts in
// fonts/<family>/, and library.json for tags, collections, fonts, brands and projects. Which folder,
// and where things sync to on this computer, is in ~/.config/library/config.json
import {
	existsSync,
	mkdirSync,
	readdirSync,
	readFileSync,
	renameSync,
	writeFileSync
} from 'node:fs';
import { createHash } from 'node:crypto';
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { homedir } from 'node:os';
import {
	basename,
	dirname,
	extname,
	join,
	relative,
	resolve,
	sep
} from 'node:path';
import { optimize, type Config as SvgoConfig } from 'svgo';

import config from '../../../config/svgo.config.mjs';
import { colours, iconStyle, type IconStyle } from '../iconStyle.ts';
import type { Style } from '../svg.ts';

export type Collection = {
	name: string;
	icons: string[];
	style: Style;
	format: `files` | `sprite`;
	/** Who uses it: `flavour/<name>` or `owner/<slug>` */
	for?: string;
};
/** A brand or project: which icon and font does each job, and how its icons are written out */
export type Owner = {
	name: string;
	kind: `brand` | `project`;
	icons: Record<string, string>;
	fonts: Record<string, string>;
	/** Fonts it uses that don't have a role */
	otherFonts?: string[];
	style: Style;
	format: `files` | `sprite`;
};
/** A font family in fonts/<id>/. Its files are whatever is in that folder */
export type Font = {
	family: string;
	category?: string;
	source?: Source;
};
/** Where an imported set came from */
export type Source = {
	url: string;
	title: string;
	licence: string;
	licenceUrl?: string;
};
export type Library = {
	tags: Record<string, string[]>;
	collections: Record<string, Collection>;
	sources: Record<string, Source>;
	owners: Record<string, Owner>;
	fonts: Record<string, Font>;
};
/** `links`: collection, or `owner/<slug>`, → folder it syncs to on this computer */
export type Config = { library?: string; links: Record<string, string> };

const configFolder = process.env.XDG_CONFIG_HOME || join(homedir(), `.config`);
const configPath = join(configFolder, `library`, `config.json`);
// Where this app kept it when it only did icons
const oldConfigPath = join(configFolder, `icons`, `config.json`);

/** Writes through a temporary file, so a sync client never picks up half a file */
const writeJson = (path: string, value: unknown) => {
	mkdirSync(dirname(path), { recursive: true });
	writeFileSync(`${path}.tmp`, `${JSON.stringify(value, null, `\t`)}\n`);
	renameSync(`${path}.tmp`, path);
};

const readJson = <T>(path: string, fallback: T): T =>
	existsSync(path) ? JSON.parse(readFileSync(path, `utf8`)) : fallback;

const storedConfig = () =>
	readJson<Config>(
		existsSync(configPath) ? configPath : oldConfigPath,
		{ links: {} }
	);

export const readConfig = (): Config => {
	const config = storedConfig();
	const fromEnvironment = process.env.LIBRARY_FOLDER || process.env.ICONS_LIBRARY;
	if (fromEnvironment) config.library = fromEnvironment;
	config.links ??= {};
	return config;
};

export const updateConfig = (change: (config: Config) => void) => {
	const config = storedConfig();
	config.links ??= {};
	change(config);
	writeJson(configPath, config);
};

export const libraryFolder = () => {
	const { library } = readConfig();
	if (!library) throw new Error(`No library folder set`);
	return library;
};

const iconsFolder = () => join(libraryFolder(), `icons`);
export const fontsFolder = () => join(libraryFolder(), `fonts`);
const libraryFile = () => join(libraryFolder(), `library.json`);

export const readLibrary = (): Library => ({
	tags: {},
	collections: {},
	sources: {},
	owners: {},
	fonts: {},
	...readJson(libraryFile(), {}),
});

/** Reads the file again just before changing it, so a change synced from another computer isn't lost */
export const updateLibrary = (change: (library: Library) => void) => {
	const library = readLibrary();
	change(library);
	writeJson(libraryFile(), library);
	return library;
};

// Reading every SVG takes minutes on a NAS, so the app keeps an index of icon ids and their styles in
// ~/.cache/library and reads an SVG only when a page shows it. The index is used straight away and
// rescanned in the background each time the app starts (icons can arrive from other computers)
type Index = Map<string, IconStyle>;
let index: Index | null = null;
let scanning: Promise<void> | null = null;
const svgs = new Map<string, string>();

const cacheFile = () =>
	join(
		process.env.XDG_CACHE_HOME || join(homedir(), `.cache`),
		`library`,
		`index-${createHash(`sha1`).update(libraryFolder()).digest(`hex`).slice(0, 8)}.json`
	);

const saveIndex = () => {
	if (index) writeJson(cacheFile(), Object.fromEntries(index));
};

const loadIndex = (): Index => {
	if (index) return index;
	index = new Map(Object.entries(readJson<Record<string, IconStyle>>(cacheFile(), {})));
	void rescan();
	return index;
};

const iconPath = (id: string) => join(iconsFolder(), `${id}.svg`);

/** Lists the icons folder again, and reads only icons the index doesn't have yet */
export const rescan = () =>
	(scanning ??= (async () => {
		const folder = iconsFolder();
		const found: string[] = [];
		const walk = async (dir: string): Promise<void> => {
			const entries = await readdir(dir, { withFileTypes: true }).catch(() => []);
			await Promise.all(
				entries.map((entry) =>
					entry.isDirectory()
						? walk(join(dir, entry.name))
						: extname(entry.name) === `.svg` &&
							found.push(relative(folder, join(dir, entry.name)).slice(0, -4).split(sep).join(`/`))
				)
			);
		};
		await walk(folder);
		const current = loadIndex();
		const seen = new Set(found);
		for (const id of current.keys()) if (!seen.has(id)) current.delete(id);
		const missing = found.filter((id) => !current.has(id));
		let done = 0;
		const read = async () => {
			for (let id = missing.pop(); id; id = missing.pop()) {
				const svg = await readFile(iconPath(id), `utf8`).catch(() => ``);
				current.set(id, iconStyle(id, svg));
				if (++done % 5000 === 0) saveIndex();
			}
		};
		await Promise.all(Array.from({ length: 32 }, read));
		index = new Map([...current].sort(([a], [b]) => a.localeCompare(b)));
		saveIndex();
	})().finally(() => {
		scanning = null;
	}));

/** Whether the background scan is still going, and how many icons it knows so far */
export const scanStatus = () => ({ scanning: Boolean(scanning), count: loadIndex().size });

export const styleOf = (id: string) => loadIndex().get(id);

export const hasIcon = (id: string) => loadIndex().has(id) || existsSync(iconPath(id));

/** One icon's SVG, or `` if there isn't one */
export const iconSvg = (id: string) => {
	if (!svgs.has(id)) svgs.set(id, existsSync(iconPath(id)) ? readFileSync(iconPath(id), `utf8`) : ``);
	return svgs.get(id) ?? ``;
};

/** Several icons, read at the same time: much faster on a NAS than one after another */
export const iconSvgs = async (ids: string[]) => {
	const todo = ids.filter((id) => !svgs.has(id));
	await Promise.all(
		todo.map(async (id) => svgs.set(id, await readFile(iconPath(id), `utf8`).catch(() => ``)))
	);
	return new Map(ids.map((id) => [id, svgs.get(id) ?? ``]));
};

/** After the library changes on this computer */
export const forgetIcons = () => {
	svgs.clear();
};

export const setOf = (id: string) => id.split(`/`)[0];

export const listSets = () =>
	Object.entries(Object.groupBy(loadIndex().keys(), setOf)).map(
		([name, ids]) => ({ name, count: ids?.length ?? 0 })
	);

/** Every word has to be in the icon's name, set or tags */
export const search = ({
	q = ``,
	set = ``,
	collection = ``,
}: {
	q?: string;
	set?: string;
	collection?: string;
}) => {
	const { tags, collections } = readLibrary();
	const words = q.toLowerCase().split(/\s+/).filter(Boolean);
	const inCollection = collection
		? new Set(collections[collection]?.icons)
		: null;
	return [...loadIndex().keys()].filter((id) => {
		if (set && setOf(id) !== set) return false;
		if (inCollection && !inCollection.has(id)) return false;
		const text = `${id} ${(tags[id] ?? []).join(` `)}`
			.toLowerCase()
			.replace(/[-_]/g, ` `);
		return words.every(
			(word) =>
				text.includes(word) || text.replaceAll(` `, `-`).includes(word)
		);
	});
};

const svgoConfig = config as SvgoConfig;

/**
 * Cleans an icon with config/svgo.config.mjs. IDs get a prefix, so icons on one page don't clash, and an icon
 * with one colour uses currentColor, so it takes the colour around it
 */
export const cleanSvg = (svg: string, id: string) => {
	const oneColour = colours(svg).size <= 1 && !/<(linear|radial)Gradient/i.test(svg);
	const clean = optimize(svg, {
		...svgoConfig,
		plugins: [
			...(svgoConfig.plugins ?? []),
			{ name: `prefixIds`, params: { prefix: id.replaceAll(`/`, `-`) } },
			...(oneColour ? [{ name: `convertColors`, params: { currentColor: true } } as const] : []),
		],
	}).data;
	// Shapes with no fill are black, so an icon with no fills at all gets one
	return oneColour && !/\sfill=/.test(clean)
		? clean.replace(/^<svg\b/, `<svg fill="currentColor"`)
		: clean;
};

/** Cleans icons already in the library: every one, or one set's. Only writes files that change */
export const cleanIcons = async (set = ``, log: (message: string) => void = () => null) => {
	const ids = [...loadIndex().keys()].filter((id) => !set || setOf(id) === set);
	let changed = 0;
	let saved = 0;
	let done = 0;
	const work = async () => {
		for (let id = ids.pop(); id; id = ids.pop()) {
			const before = await readFile(iconPath(id), `utf8`).catch(() => ``);
			if (!before) continue;
			const after = cleanSvg(before, id);
			if (after !== before) {
				await writeFile(iconPath(id), after);
				changed++;
				saved += before.length - after.length;
			}
			svgs.set(id, after);
			loadIndex().set(id, iconStyle(id, after));
			if (++done % 2000 === 0) {
				log(`${done} checked, ${changed} cleaned`);
				saveIndex();
			}
		}
	};
	await Promise.all(Array.from({ length: 32 }, work));
	saveIndex();
	return { checked: done, changed, saved };
};

/** Lower case and hyphens, keeping folders but never `..` */
export const slug = (text: string) =>
	text
		.toLowerCase()
		.replace(/\.svg$/, ``)
		.split(`/`)
		.map((part) => part.replace(/[^a-z0-9]+/g, `-`).replace(/^-+|-+$/g, ``))
		.filter(Boolean)
		.join(`/`);

/** Adds or replaces icons. `name` can include folders, which stay as folders inside the set */
export const addIcons = (
	set: string,
	icons: { name: string; svg: string }[]
) => {
	const folder = join(iconsFolder(), slug(set));
	const added: string[] = [];
	for (const { name, svg } of icons) {
		if (!slug(name)) continue;
		const id = `${slug(set)}/${slug(name)}`;
		const path = join(folder, `${slug(name)}.svg`);
		if (!path.startsWith(folder + sep)) continue;
		mkdirSync(dirname(path), { recursive: true });
		const clean = cleanSvg(svg, id);
		writeFileSync(path, clean);
		svgs.set(id, clean);
		loadIndex().set(id, iconStyle(id, clean));
		added.push(id);
	}
	saveIndex();
	return added;
};

/** Every SVG in a folder and the folders inside it, for importing an export from another app */
export const readFolder = (folder: string) => {
	const root = resolve(folder);
	return readdirSync(root, { recursive: true, withFileTypes: true })
		.filter((entry) => entry.isFile() && extname(entry.name) === `.svg`)
		.map((entry) => {
			const path = join(entry.parentPath, entry.name);
			return {
				name: relative(root, path).split(sep).join(`/`),
				svg: readFileSync(path, `utf8`),
			};
		});
};

export const iconName = (id: string) => basename(id);
