// Brings in libraries from the apps this one replaces: Nucleo (icons) and FontBase (fonts). They only
// read from those folders. Running one again adds what's new and updates the rest
import { copyFileSync, existsSync, mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { extname, join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { describeFont, saveFont, toDesktop } from './fonts.ts';
import { addIcons, slug, updateLibrary } from './library.ts';

type Log = (line: string) => void;

const tagsOf = (...lists: (string | null)[]) => [
	...new Set(lists.flatMap((list) => (list ?? ``).split(`,`)).map((tag) => tag.trim().toLowerCase()).filter(Boolean)),
];

/**
 * Nucleo keeps its icons as sets/<set id>/<icon id>.svg and nc-projects/<project>/<icon id>.svg, and
 * their names, tags, sets and projects in data.sqlite3. Sets become sets here (Google Material Icons
 * with folders for Filled/Action…), and projects become collections of the icons in them
 */
export const importNucleo = (folder: string, log: Log = () => {}) => {
	// A copy, so a sync client never finds the database locked
	const temporary = mkdtempSync(join(tmpdir(), `nucleo-`));
	copyFileSync(join(folder, `data.sqlite3`), join(temporary, `data.sqlite3`));
	const db = new DatabaseSync(join(temporary, `data.sqlite3`), { readOnly: true });
	try {
		type Row = Record<string, string | number | null>;
		const groups = new Map((db.prepare(`select id, title, group_id from groups`).all() as Row[]).map((row) => [row.id, row]));
		const sets = new Map((db.prepare(`select id, title, group_id from sets`).all() as Row[]).map((row) => [row.id, row]));
		/** The set's group, any group above that, and the set: [Google Material Icons, Filled, Action] */
		// A title like Maps/Location is one folder, not two
		const title = (row?: Row) => String(row?.title ?? ``).replaceAll(`/`, ` `);
		const pathOf = (setId: number) => {
			const path = [title(sets.get(setId)) || String(setId)];
			let group = groups.get(sets.get(setId)?.group_id ?? -1);
			while (group) {
				path.unshift(title(group));
				group = groups.get(group.group_id ?? -1);
			}
			return path;
		};
		const icons = db.prepare(`select id, name, filename, set_id, project_id, tags, nucleo_tags, klass, grid from icons`).all() as Row[];
		const tags: Record<string, string[]> = {};
		const add = (set: string, batch: { name: string; svg: string; tags: string[] }[]) => {
			const ids = addIcons(set, batch);
			batch.forEach((icon, index) => {
				if (ids[index] && icon.tags.length) tags[ids[index]] = icon.tags;
			});
			return ids;
		};
		const nameOf = (icon: Row) => String(icon.name || String(icon.filename ?? icon.id).replace(/\.svg$/, ``));
		// Nucleo has each icon in several styles and sizes with the same name, so those get a folder each
		// (outline-24/bouquet), and anything that still clashes gets its Nucleo id
		const used = new Set<string>();
		const unique = (set: string, path: string[], icon: Row) => {
			let name = [...path, nameOf(icon)].join(`/`);
			if (used.has(slug(`${set}/${name}`))) name = `${name}-${icon.id}`;
			used.add(slug(`${set}/${name}`));
			return name;
		};
		const styleFolder = (members: Row[]) => {
			const styles = new Set(members.map((icon) => `${icon.klass}-${icon.grid}`));
			return (icon: Row) => (styles.size > 1 ? [`${icon.klass}-${icon.grid}`] : []);
		};

		let count = 0;
		const bySet = Map.groupBy(icons.filter((icon) => icon.set_id), (icon) => Number(icon.set_id));
		for (const [setId, members] of bySet) {
			const files = join(folder, `sets`, String(setId));
			if (!existsSync(files)) continue;
			const [top, ...inside] = pathOf(setId);
			const style = styleFolder(members);
			const batch = members
				.filter((icon) => existsSync(join(files, `${icon.id}.svg`)))
				.map((icon) => ({ name: unique(top, [...inside, ...style(icon)], icon), svg: readFileSync(join(files, `${icon.id}.svg`), `utf8`), tags: tagsOf(icon.tags as string, icon.nucleo_tags as string) }));
			if (!batch.length) continue;
			count += add(top, batch).length;
			log(`${[top, ...inside].join(` / `)}: ${batch.length}`);
		}

		const collections: Record<string, { name: string; icons: string[] }> = {};
		for (const project of db.prepare(`select id, title, path from projects`).all() as Row[]) {
			const files = join(folder, `nc-projects`, String(project.path).split(/[\\/]/).at(-1) ?? ``);
			if (!existsSync(files)) continue;
			const members = icons.filter((icon) => icon.project_id === project.id && existsSync(join(files, `${icon.id}.svg`)));
			const style = styleFolder(members);
			const batch = members
				.map((icon) => ({ name: unique(`nucleo`, style(icon), icon), svg: readFileSync(join(files, `${icon.id}.svg`), `utf8`), tags: tagsOf(icon.tags as string, icon.nucleo_tags as string) }));
			const ids = add(`nucleo`, batch);
			count += ids.length;
			collections[slug(String(project.title))] = { name: String(project.title), icons: ids };
			log(`Project ${project.title}: ${ids.length}`);
		}

		updateLibrary((library) => {
			for (const [id, list] of Object.entries(tags)) library.tags[id] = [...new Set([...(library.tags[id] ?? []), ...list])];
			for (const [key, { name, icons: ids }] of Object.entries(collections)) {
				const collection = (library.collections[key] ??= { name, icons: [], style: { colour: `currentColor`, stroke: ``, size: `` }, format: `files` });
				collection.icons = [...new Set([...collection.icons, ...ids])];
			}
		});
		return { icons: count, collections: Object.keys(collections) };
	}
	finally {
		db.close();
		rmSync(temporary, { recursive: true, force: true });
	}
};

const fontTypes = new Set([`.ttf`, `.otf`, `.woff`, `.woff2`]);
// FontBase's own lists, rather than ones someone made
const builtIn = new Set([`All`, `Active`, `Inactive`, `Favorites`, `Recent`]);

/**
 * Adds fonts to families, keeping weights apart: when two files in a family have the same weight and
 * style (like Arno Pro's Caption and Display sizes), the later one goes in a family of its own name
 */
export const addFonts = async (files: string[], source: (path: string) => string | null, log: Log = () => {}) => {
	/** <family id>/<weight-style> → the PostScript name of the font in it */
	const taken = new Map<string, string>();
	const families: Record<string, { family: string; source: string | null }> = {};
	const byName: Record<string, string> = {};
	// In name order, so Bold comes before Bold Caption and keeps the family's own name
	for (const path of [...files].sort()) {
		try {
			const desktop = await toDesktop(readFileSync(path));
			const { family, ownFamily, postscriptName, variant } = describeFont(desktop);
			// The same font is often in more than one folder: that's a copy, not another style
			const copyOf = [family, ownFamily].find((name) => taken.get(`${slug(name)}/${variant}`) === postscriptName);
			let name = copyOf ?? family;
			if (!copyOf && taken.has(`${slug(name)}/${variant}`)) name = ownFamily;
			if (!copyOf && taken.has(`${slug(name)}/${variant}`)) name = postscriptName.replace(/-/g, ` `);
			const id = slug(name);
			if (!copyOf) {
				taken.set(`${id}/${variant}`, postscriptName);
				await saveFont(id, desktop, variant);
				families[id] = { family: name, source: source(path) };
			}
			byName[postscriptName] = id;
			byName[path.split(`/`).at(-1)?.replace(/\.\w+$/, ``) ?? ``] = id;
		}
		catch (problem) {
			log(`Skipped ${path}: ${(problem as Error).message}`);
		}
	}
	updateLibrary(({ fonts }) => {
		for (const [id, { family, source }] of Object.entries(families)) {
			fonts[id] = { ...fonts[id], family };
			if (source && !fonts[id].source) {
				fonts[id].source = { url: `https://fonts.google.com/specimen/${encodeURIComponent(family)}`, title: source, licence: `See Google Fonts` };
			}
		}
	});
	return { families: Object.keys(families), byName };
};

/**
 * FontBase keeps fonts in its folder, Google fonts it downloaded in Providers/Google, and collections in
 * .fontbase/collections.<version>, listed by PostScript name. Brings in its own fonts and the Google fonts
 * a collection uses (the rest of Google Fonts is a search away), and makes each collection a project
 */
export const importFontBase = async (folder: string, log: Log = () => {}, skip: string[] = []) => {
	const settings = join(folder, `.fontbase`);
	const listFile = existsSync(settings) ? readdirSync(settings).filter((name) => name.startsWith(`collections.`)).sort().at(-1) : null;
	const lists: { name: string; query?: { ids?: string[] } }[] = listFile ? Object.values(JSON.parse(readFileSync(join(settings, listFile), `utf8`))) : [];
	const wanted = new Set(lists.flatMap((list) => list.query?.ids ?? []));

	const own = readdirSync(folder)
		.filter((name) => fontTypes.has(extname(name).toLowerCase()))
		.map((name) => join(folder, name));
	const providers = join(folder, `Providers`);
	const provided = existsSync(providers)
		? readdirSync(providers).flatMap((provider) =>
			readdirSync(join(providers, provider))
				.filter((name) => fontTypes.has(extname(name).toLowerCase()) && wanted.has(name.replace(/\.\w+$/, ``)))
				.map((name) => join(providers, provider, name))
		)
		: [];
	log(`${own.length} of FontBase's own fonts and ${provided.length} from providers that collections use`);
	const { families, byName } = await addFonts([...own, ...provided], (path) => (path.startsWith(providers) ? `Google Fonts` : null), log);

	const owners: string[] = [];
	const missing: string[] = [];
	updateLibrary((library) => {
		for (const list of lists) {
			const ids = list.query?.ids ?? [];
			if (!ids.length || builtIn.has(list.name) || skip.includes(list.name)) continue;
			const fonts = [...new Set(ids.map((id) => byName[id]).filter(Boolean))];
			missing.push(...ids.filter((id) => !byName[id]).map((id) => `${list.name}: ${id}`));
			const key = slug(list.name).replaceAll(`/`, `-`);
			const owner = (library.owners[key] ??= { name: list.name, kind: `project`, icons: {}, fonts: {}, otherFonts: [], style: { colour: `currentColor`, stroke: ``, size: `` }, format: `files` });
			owner.otherFonts = [...new Set([...(owner.otherFonts ?? []), ...fonts])];
			owners.push(list.name);
		}
	});
	return { families: families.length, owners, missing };
};
