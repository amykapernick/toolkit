// Writes collections, and brands' and projects' icons and fonts, into folders in repos. A manifest in
// each folder lists what this app wrote, so it only ever removes its own files and leaves the rest alone
import {
	existsSync,
	mkdirSync,
	readFileSync,
	rmSync,
	writeFileSync
} from 'node:fs';
import { dirname, join, resolve, sep } from 'node:path';
import { takesColour } from '../iconStyle.ts';
import { fileNames, styleSvg, toSprite, type Style } from '../svg.ts';
import { fontCss, fontPath, variants } from './fonts.ts';
import {
	hasIcon,
	iconSvg,
	styleOf,
	readConfig,
	readLibrary,
	type Collection,
	type Owner
} from './library.ts';

type Files = Record<string, string | Buffer>;

/** Icons named by `names`, as separate files or one sprite */
const iconFiles = (names: Record<string, string>, style: Style, format: Collection[`format`], folder = ``): Files => {
	const styled = Object.entries(names)
		.filter(([id]) => hasIcon(id))
		.map(([id, name]) => ({ name, svg: styleSvg(iconSvg(id), style, !takesColour(styleOf(id))) }));
	if (format === `sprite`) return { [`${folder}sprite.svg`]: toSprite(styled) };
	return Object.fromEntries(styled.map(({ name, svg }) => [`${folder}${name}.svg`, `${svg}\n`]));
};

/** The files a collection becomes: file name → contents */
export const collectionFiles = (collection: Collection): Record<string, string> => {
	const ids = collection.icons.filter(hasIcon);
	const names = fileNames(ids);
	return iconFiles(Object.fromEntries(ids.map((id) => [id, names[id]])), collection.style, collection.format) as Record<string, string>;
};

/** A brand or project: icons/<role>.svg, and fonts/ with each family's WOFF2 files and fonts.css */
export const ownerFiles = (owner: Owner) => {
	const byIcon = Object.fromEntries(Object.entries(owner.icons).map(([role, id]) => [id, role]));
	const files: Files = iconFiles(byIcon, owner.style, owner.format, `icons/`);
	const { fonts } = readLibrary();
	const css: string[] = [];
	for (const id of new Set([...Object.values(owner.fonts), ...(owner.otherFonts ?? [])])) {
		for (const { file } of variants(id)) {
			const path = fontPath(id, `${file}.woff2`);
			if (path) files[`fonts/${id}/${file}.woff2`] = readFileSync(path);
		}
		css.push(fontCss(id, fonts[id]?.family ?? id, `./${id}`));
	}
	if (css.length) files[`fonts/fonts.css`] = `/* Written by the library app */\n${css.join(`\n`)}`;
	return files;
};

const same = (path: string, contents: string | Buffer) =>
	existsSync(path) && readFileSync(path).equals(Buffer.from(contents));

/** Writes the files, and removes ones it wrote before that aren't wanted any more */
const writeFolder = (folder: string, files: Files, manifestName: string) => {
	const root = resolve(folder);
	mkdirSync(root, { recursive: true });
	const manifestPath = join(root, manifestName);
	const before: string[] = existsSync(manifestPath) ? JSON.parse(readFileSync(manifestPath, `utf8`)).files : [];
	const written: string[] = [];
	const removed: string[] = [];
	for (const [name, contents] of Object.entries(files)) {
		const path = join(root, name);
		if (!path.startsWith(root + sep) || same(path, contents)) continue;
		mkdirSync(dirname(path), { recursive: true });
		writeFileSync(path, contents);
		written.push(name);
	}
	for (const name of before) {
		const path = join(root, name);
		if (name in files || !path.startsWith(root + sep)) continue;
		rmSync(path, { force: true });
		removed.push(name);
	}
	writeFileSync(
		manifestPath,
		`${JSON.stringify({ note: `Written by the library app. Change it there, not these files`, files: Object.keys(files) }, null, `\t`)}\n`
	);
	return { folder: root, written, removed };
};

/** `slug` is a collection's, or `owner/<slug>` for a brand or project */
export const sync = (slug: string) => {
	const folder = readConfig().links[slug];
	const library = readLibrary();
	const ownerSlug = slug.startsWith(`owner/`) ? slug.slice(6) : null;
	const thing = ownerSlug ? library.owners[ownerSlug] : library.collections[slug];
	if (!thing) throw new Error(`There's nothing called ${slug} to sync`);
	if (!folder) throw new Error(`${thing.name} isn't linked to a folder on this computer`);
	const icons = ownerSlug ? Object.values((thing as Owner).icons) : (thing as Collection).icons;
	const result = ownerSlug
		? writeFolder(folder, ownerFiles(thing as Owner), `.library.json`)
		: writeFolder(folder, collectionFiles(thing as Collection), `.icons.json`);
	return { ...result, missing: icons.filter((id) => !hasIcon(id)) };
};

export const syncCollection = sync;

/** Everything linked on this computer. A failure in one doesn't stop the rest */
export const syncAll = () =>
	Object.keys(readConfig().links).map((slug) => {
		try {
			return { slug, ...sync(slug) };
		}
		catch (error) {
			return { slug, error: (error as Error).message };
		}
	});

/** Syncs the things that changed, if this computer links them to a folder */
export const resync = (slugs: string[]) => {
	const { links } = readConfig();
	const errors = slugs
		.filter((name) => links[name])
		.flatMap((name) => {
			try {
				sync(name);
				return [];
			}
			catch (error) {
				return [`${name}: ${(error as Error).message}`];
			}
		});
	return errors.length ? { syncErrors: errors } : {};
};
