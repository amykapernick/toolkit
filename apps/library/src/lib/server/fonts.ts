// Font families in fonts/<id>/ in the library, one file per weight and style: <weight>-<style>.ttf (or
// .otf) for installing, and .woff2 for websites. Fonts come from Fontsource (every Google font and more)
// or from files, which are converted to whichever of those is missing
import { execFileSync } from 'node:child_process';
import {
	copyFileSync,
	existsSync,
	mkdirSync,
	readdirSync,
	readFileSync,
	rmSync,
	writeFileSync
} from 'node:fs';
import { homedir } from 'node:os';
import { extname, join } from 'node:path';
import { inflateSync } from 'node:zlib';
import { fontace } from 'fontace';
import { create } from 'fontkitten';
import wawoff2 from 'wawoff2';
import { fontsFolder, readLibrary, slug, updateLibrary } from './library.ts';

export type Variant = {
	/** `400`, or `100 900` for a variable font */
	weight: string;
	style: string;
	/** File name without its extension */
	file: string;
	formats: string[];
};

const fontFile = /^(\d{1,4}(?:_\d{1,4})?)-(normal|italic)\.(ttf|otf|woff2)$/;

/** The weights and styles in a family's folder */
export const variants = (id: string): Variant[] => {
	const folder = join(fontsFolder(), id);
	if (!existsSync(folder)) return [];
	const found = new Map<string, Variant>();
	for (const name of readdirSync(folder)) {
		const match = name.match(fontFile);
		if (!match) continue;
		const [, weight, style, format] = match;
		const file = `${weight}-${style}`;
		const variant = found.get(file) ?? { weight: weight.replace(`_`, ` `), style, file, formats: [] };
		variant.formats.push(format);
		found.set(file, variant);
	}
	return [...found.values()].sort((a, b) => parseInt(a.weight) - parseInt(b.weight) || a.style.localeCompare(b.style));
};

export const listFonts = () => {
	const { fonts } = readLibrary();
	const folder = fontsFolder();
	const ids = existsSync(folder)
		? readdirSync(folder, { withFileTypes: true }).filter((entry) => entry.isDirectory()).map((entry) => entry.name)
		: [];
	return ids
		.map((id) => ({ id, family: fonts[id]?.family ?? id, category: fonts[id]?.category ?? ``, source: fonts[id]?.source, variants: variants(id) }))
		.sort((a, b) => a.family.localeCompare(b.family));
};

/** The path of one of a family's files, or null if it isn't one */
export const fontPath = (id: string, name: string) => {
	if (!fontFile.test(name) || slug(id) !== id) return null;
	const path = join(fontsFolder(), id, name);
	return existsSync(path) ? path : null;
};

// WOFF 1 is the font's tables, each compressed with zlib. Put them back together as a TTF or OTF
const fromWoff = (woff: Buffer) => {
	const count = woff.readUInt16BE(12);
	const tables = Array.from({ length: count }, (_, index) => {
		const at = 44 + index * 20;
		const [offset, compressed, length] = [woff.readUInt32BE(at + 4), woff.readUInt32BE(at + 8), woff.readUInt32BE(at + 12)];
		const data = woff.subarray(offset, offset + compressed);
		return { tag: woff.subarray(at, at + 4), checksum: woff.readUInt32BE(at + 16), data: compressed < length ? inflateSync(data) : data };
	});
	const power = 2 ** Math.floor(Math.log2(count));
	const header = Buffer.alloc(12 + count * 16);
	header.writeUInt32BE(woff.readUInt32BE(4), 0);
	header.writeUInt16BE(count, 4);
	header.writeUInt16BE(power * 16, 6);
	header.writeUInt16BE(Math.log2(power), 8);
	header.writeUInt16BE(count * 16 - power * 16, 10);
	let offset = header.length;
	const parts: Buffer[] = [header];
	tables.forEach(({ tag, checksum, data }, index) => {
		const at = 12 + index * 16;
		tag.copy(header, at);
		header.writeUInt32BE(checksum, at + 4);
		header.writeUInt32BE(offset, at + 8);
		header.writeUInt32BE(data.length, at + 12);
		const padded = Buffer.alloc(Math.ceil(data.length / 4) * 4);
		data.copy(padded);
		parts.push(padded);
		offset += padded.length;
	});
	return Buffer.concat(parts);
};

/** Any font file as TTF or OTF, which is what computers install */
export const toDesktop = async (data: Buffer) => {
	const signature = data.subarray(0, 4).toString(`latin1`);
	if (signature === `wOF2`) return Buffer.from(await wawoff2.decompress(data));
	if (signature === `wOFF`) return fromWoff(data);
	if (signature === `OTTO` || signature === `true` || data.readUInt32BE(0) === 0x00010000) return data;
	throw new Error(`That isn't a TTF, OTF, WOFF or WOFF2 font`);
};

// Older fonts put the weight in the family name (Barlow Condensed Thin) instead of a typographic family
const weightWords = /\s+(hairline|thin|extra ?light|ultra ?light|light|book|regular|normal|medium|semi ?bold|demi ?bold|bold|extra ?bold|ultra ?bold|black|heavy|italic|oblique)$/i;
const withoutWeight = (family: string) => {
	let name = family;
	while (weightWords.test(name)) name = name.replace(weightWords, ``);
	return name || family;
};

/** What a TTF or OTF is: its family, the family name its own style uses, and its file name in the library */
export const describeFont = (desktop: Buffer) => {
	const font = create(desktop) as { getName: (key: string) => string | null; familyName: string; postscriptName: string };
	const { weight, style } = fontace(desktop);
	return {
		// Fonts with many weights keep the plain name in the typographic family
		family: font.getName(`preferredFamily`) || withoutWeight(font.familyName),
		ownFamily: withoutWeight(font.familyName),
		postscriptName: font.postscriptName,
		variant: `${String(weight).replace(/^normal$/, `400`).replace(/^bold$/, `700`).replace(` `, `_`)}-${style === `italic` ? `italic` : `normal`}`,
	};
};

export const familyOf = (desktop: Buffer) => describeFont(desktop).family;

const extensionOf = (desktop: Buffer) => (desktop.subarray(0, 4).toString(`latin1`) === `OTTO` ? `otf` : `ttf`);

/** Saves a TTF or OTF and a WOFF2 of it, named by the weight and style inside it */
export const saveFont = async (id: string, desktop: Buffer, variant = describeFont(desktop).variant) => {
	if (!fontFile.test(`${variant}.ttf`)) throw new Error(`Couldn't tell the weight of a ${id} file`);
	const folder = join(fontsFolder(), id);
	mkdirSync(folder, { recursive: true });
	writeFileSync(join(folder, `${variant}.${extensionOf(desktop)}`), desktop);
	writeFileSync(join(folder, `${variant}.woff2`), await wawoff2.compress(desktop));
};

/** Adds font files (any format). The family name comes from the first file unless one is given */
export const addFontFiles = async (files: Buffer[], family = ``) => {
	if (!files.length) throw new Error(`Choose some font files`);
	const named = family || familyOf(await toDesktop(files[0]));
	const id = slug(named);
	if (!id) throw new Error(`Give the family a name with letters or numbers in it`);
	for (const file of files) await saveFont(id, await toDesktop(file));
	updateLibrary(({ fonts }) => {
		fonts[id] = { ...fonts[id], family: named };
	});
	return { id, family: named };
};

// Fontsource has every Google font and some others, with a TTF and WOFF2 of each weight and style
const fontsource = `https://api.fontsource.org/v1/fonts`;
type Listing = { id: string; family: string; category: string; weights: number[]; styles: string[]; type: string };
let listing: { at: number; fonts: Listing[] } | null = null;

const getJson = async (url: string) => {
	const response = await fetch(url, { headers: { accept: `application/json` } });
	if (!response.ok) throw new Error(`Fontsource answered ${response.status} for ${url}`);
	return response.json();
};

/** Families whose name has every word in it. The list is fetched once a day */
export const searchFontsource = async (query: string, category = ``) => {
	if (!listing || Date.now() - listing.at > 86_400_000) listing = { at: Date.now(), fonts: await getJson(fontsource) };
	const words = query.toLowerCase().split(/\s+/).filter(Boolean);
	return listing.fonts.filter(
		(font) => (!category || font.category === category) && words.every((word) => font.family.toLowerCase().includes(word))
	);
};

export const fontsourceCategories = () => [...new Set(listing?.fonts.map((font) => font.category))].sort();

type Details = Listing & {
	defSubset: string;
	license?: string | { type?: string; url?: string };
	variants: Record<string, Record<string, Record<string, { url: Record<string, string> }>>>;
};

/**
 * Downloads the weights and styles chosen, in the family's main subset (usually latin). Fontsource
 * has a WOFF2 and TTF of each, so nothing needs converting
 */
export const addFromFontsource = async (fontId: string, weights: string[], styles: string[]) => {
	if (slug(fontId) !== fontId) throw new Error(`That isn't a Fontsource font`);
	const details: Details = await getJson(`${fontsource}/${fontId}`);
	const id = slug(details.family);
	const folder = join(fontsFolder(), id);
	mkdirSync(folder, { recursive: true });
	let added = 0;
	for (const weight of weights) {
		for (const style of styles) {
			const subsets = details.variants?.[weight]?.[style];
			const urls = subsets?.[details.defSubset]?.url ?? Object.values(subsets ?? {})[0]?.url;
			if (!urls?.ttf || !urls.woff2) continue;
			for (const format of [`ttf`, `woff2`]) {
				const response = await fetch(urls[format]);
				if (!response.ok) throw new Error(`Couldn't download ${details.family} ${weight} ${style}: ${response.status}`);
				writeFileSync(join(folder, `${weight}-${style}.${format}`), Buffer.from(await response.arrayBuffer()));
			}
			added++;
		}
	}
	if (!added) throw new Error(`${details.family} doesn't come in those weights and styles`);
	const licence = typeof details.license === `string` ? details.license : details.license?.type;
	updateLibrary(({ fonts }) => {
		fonts[id] = {
			family: details.family,
			category: details.category,
			source: {
				url: `https://fontsource.org/fonts/${fontId}`,
				title: `Fontsource`,
				licence: licence ?? `See Fontsource`,
				...(typeof details.license === `object` && details.license?.url ? { licenceUrl: details.license.url } : {}),
			},
		};
	});
	return { id, family: details.family, added };
};

export const deleteFont = (id: string) => {
	if (slug(id) !== id) return;
	rmSync(join(fontsFolder(), id), { recursive: true, force: true });
	updateLibrary(({ fonts }) => {
		delete fonts[id];
	});
};

/** @font-face rules for a family's WOFF2 files, which are at `${base}/<weight>-<style>.woff2` */
export const fontCss = (id: string, family: string, base: string) =>
	variants(id)
		.filter((variant) => variant.formats.includes(`woff2`))
		.map(
			({ weight, style, file }) =>
				`@font-face {\n\tfont-family: '${family.replace(/[^\p{L}\p{N} _-]/gu, ``)}';\n\tfont-style: ${style};\n\tfont-weight: ${weight};\n\tfont-display: swap;\n\tsrc: url('${base}/${file}.woff2') format('woff2');\n}\n`
		)
		.join(`\n`);

// Installing on this computer. On Linux the files go in ~/.local/share/fonts/library/<id>; in WSL they're
// installed for the Windows user, which is where the apps that need them run
const isWsl = () =>
	Boolean(process.env.WSL_DISTRO_NAME) || (existsSync(`/proc/version`) && /microsoft/i.test(readFileSync(`/proc/version`, `utf8`)));

const run = (command: string, args: string[]) => execFileSync(command, args, { encoding: `utf8` }).trim();

const windowsFonts = () => {
	const local = run(`cmd.exe`, [`/c`, `echo %LOCALAPPDATA%`]).replace(/\r/g, ``);
	return join(run(`wslpath`, [`-u`, local]), `Microsoft`, `Windows`, `Fonts`);
};
const registry = `HKCU\\Software\\Microsoft\\Windows NT\\CurrentVersion\\Fonts`;
const linuxFonts = () => join(process.env.XDG_DATA_HOME || join(homedir(), `.local`, `share`), `fonts`, `library`);

const desktopFiles = (id: string) =>
	variants(id).flatMap(({ file, formats }) => formats.filter((format) => format !== `woff2`).map((format) => `${file}.${format}`));

export const installedFonts = (): string[] => {
	try {
		if (isWsl()) {
			const folder = windowsFonts();
			const names = existsSync(folder) ? readdirSync(folder) : [];
			return [...new Set(names.filter((name) => name.startsWith(`library-`)).map((name) => name.split(`--`)[0].slice(8)))];
		}
		return existsSync(linuxFonts()) ? readdirSync(linuxFonts()) : [];
	}
	catch {
		return [];
	}
};

export const installFont = (id: string) => {
	const files = desktopFiles(id);
	if (!files.length) throw new Error(`${id} has no TTF or OTF files to install`);
	const family = readLibrary().fonts[id]?.family ?? id;
	if (isWsl()) {
		const folder = windowsFonts();
		mkdirSync(folder, { recursive: true });
		for (const name of files) {
			const target = join(folder, `library-${id}--${name}`);
			copyFileSync(join(fontsFolder(), id, name), target);
			const kind = extname(name) === `.otf` ? `OpenType` : `TrueType`;
			run(`reg.exe`, [`add`, registry, `/v`, `${family} ${name.replace(/\.\w+$/, ``)} (${kind})`, `/t`, `REG_SZ`, `/d`, run(`wslpath`, [`-w`, target]), `/f`]);
		}
	}
	else {
		const folder = join(linuxFonts(), id);
		rmSync(folder, { recursive: true, force: true });
		mkdirSync(folder, { recursive: true });
		for (const name of files) copyFileSync(join(fontsFolder(), id, name), join(folder, `${id}-${name}`));
		run(`fc-cache`, [`-f`, folder]);
	}
	return files.length;
};

export const uninstallFont = (id: string) => {
	if (slug(id) !== id) return;
	if (isWsl()) {
		const folder = windowsFonts();
		const family = readLibrary().fonts[id]?.family ?? id;
		for (const name of readdirSync(folder).filter((file) => file.startsWith(`library-${id}--`))) {
			const original = name.slice(`library-${id}--`.length);
			const kind = extname(name) === `.otf` ? `OpenType` : `TrueType`;
			try {
				run(`reg.exe`, [`delete`, registry, `/v`, `${family} ${original.replace(/\.\w+$/, ``)} (${kind})`, `/f`]);
			}
			catch {
				// Already gone from the registry
			}
			rmSync(join(folder, name), { force: true });
		}
	}
	else {
		rmSync(join(linuxFonts(), id), { recursive: true, force: true });
		run(`fc-cache`, [`-f`]);
	}
};
