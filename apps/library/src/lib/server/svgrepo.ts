// Imports one SVG Repo collection, every page of it. Follows their crawling guidance
// (https://www.svgrepo.com/llms.txt): one request at a time, a second apart, and stop on a 429 or a
// block. It saves as it goes and skips icons the library has, so running it again carries on. Check the
// licence it saves with the set before using the icons
import { addIcons, search, updateLibrary, type Source } from './library.ts';

const site = `https://www.svgrepo.com`;
const headers = {
	'user-agent': `icons-library/1.0 (personal icon manager, one collection at a time)`,
};
const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));

let last = 0;
/** Tries server and connection errors again after a longer and longer wait, but never a 429 or a block. A missing page is `` */
const get = async (url: string, retries = [30, 120, 600]): Promise<string> => {
	await wait(Math.max(0, last + 1000 - Date.now()));
	last = Date.now();
	const response = await fetch(url, { headers, redirect: `follow` }).catch(() => null);
	if (response?.status === 429)
		throw new Error(
			`SVG Repo asked us to slow down (429). Try again later`
		);
	if (response?.ok) return response.text();
	if (response?.status === 404) return ``;
	const [seconds, ...rest] = retries;
	if (seconds && (!response || response.status >= 500)) {
		await wait(seconds * 1000);
		return get(url, rest);
	}
	throw new Error(`SVG Repo gave ${response?.status ?? `no answer`} for ${url}`);
};

/** `url` is a collection page, like https://www.svgrepo.com/collection/medical-line-icons-vector-collection/ */
export const collectionSlug = (url: string) => {
	const parsed = URL.parse(url);
	const match = parsed?.pathname.match(/^\/collection\/([a-z0-9-]+)/);
	if (parsed?.hostname !== `www.svgrepo.com` || !match)
		throw new Error(`That isn't an SVG Repo collection link`);
	return match[1];
};

export const importCollection = async (
	url: string,
	progress: (message: string) => void = () => {}
) => {
	const slug = collectionSlug(url);
	const pages = [`${site}/collection/${slug}/`];
	const icons = new Map<string, string>();
	let title = slug;
	// Only pages the site links to, never guessed ones
	for (let index = 0; index < pages.length; index++) {
		progress(`Reading page ${index + 1}`);
		const html = await get(pages[index]);
		if (index === 0)
			title = html.match(/<h1[^>]*>([^<]+)/)?.[1]?.trim() ?? slug;
		for (const [, id, name] of html.matchAll(
			/href="\/svg\/(\d+)\/([a-z0-9-]+)"/g
		))
			icons.set(id, name);
		for (const [, page] of html.matchAll(
			new RegExp(`href="/collection/${slug}/(\\d+)/?"`, `g`)
		)) {
			const next = `${site}/collection/${slug}/${page}/`;
			if (!pages.includes(next)) pages.push(next);
		}
	}

	const [firstId, firstName] = [...icons][0] ?? [];
	if (!firstId) throw new Error(`Found no icons in that collection`);
	const detail = await get(`${site}/svg/${firstId}/${firstName}`);
	const licence = detail.match(/rel="license" href="([^"]+)">([^<]+)/);

	const source: Source = {
		url: `${site}/collection/${slug}/`,
		title,
		licence: licence?.[2] ?? `Unknown: check on SVG Repo`,
		licenceUrl: licence?.[1],
	};
	updateLibrary((library) => {
		library.sources[slug] = source;
	});

	// Icons downloaded by hand have their SVG Repo id in the name, and the set can be inside another
	const have = new Set<string>();
	for (const icon of search({ q: slug })) {
		if (!icon.split(`/`).slice(0, -1).includes(slug)) continue;
		have.add(icon);
		const id = icon.match(/-(\d+)(?:-\d+)?$/)?.[1];
		if (id) have.add(id);
	}
	// Some collections have several icons with one name: the first keeps it, the rest get their id too
	const names = new Set<string>();
	const missing: { id: string; name: string; file: string }[] = [];
	for (const [id, name] of icons) {
		const file = names.has(name) ? `${name}-${id}` : name;
		names.add(name);
		if (!have.has(id) && !have.has(`${slug}/${file}`)) missing.push({ id, name, file });
	}

	let files: { name: string; svg: string }[] = [];
	const failed: string[] = [];
	let added = 0;
	const save = () => {
		added += addIcons(slug, files).length;
		files = [];
	};
	try {
		for (const [index, { id, name, file }] of missing.entries()) {
			progress(`Downloading ${index + 1} of ${missing.length}`);
			const svg = await get(`${site}/download/${id}/${name}.svg`);
			if (!svg) {
				failed.push(`${name}-${id}`);
				continue;
			}
			if (!svg.trimStart().startsWith(`<`) || !/<svg\b/.test(svg))
				throw new Error(`${name} didn't come back as an SVG`);
			files.push({ name: file, svg });
			if (files.length === 25) save();
		}
	}
	finally {
		save();
	}
	return { set: slug, added, total: icons.size, failed, source };
};
