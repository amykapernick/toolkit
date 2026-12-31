// Imports one SVG Repo collection, every page of it. Follows their crawling guidance
// (https://www.svgrepo.com/llms.txt): one request at a time, a second apart, and stop on a 429 or a
// block. Check the licence it saves with the set before using the icons
const site = `https://www.svgrepo.com`;
const headers = {
	'user-agent': `icons-library/1.0 (personal icon manager, one collection at a time)`,
};
const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));

let last = 0;
const get = async (url: string) => {
	await wait(Math.max(0, last + 1000 - Date.now()));
	last = Date.now();
	const response = await fetch(url, { headers, redirect: `follow` });
	if (response.status === 429)
		throw new Error(
			`SVG Repo asked us to slow down (429). Try again later`
		);
	if (!response.ok)
		throw new Error(`SVG Repo gave ${response.status} for ${url}`);
	return response.text();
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

	const files: { name: string; svg: string }[] = [];
	for (const [id, name] of icons) {
		progress(`Downloading ${files.length + 1} of ${icons.size}`);
		const svg = await get(`${site}/download/${id}/${name}.svg`);
		if (!svg.trimStart().startsWith(`<`) || !/<svg\b/.test(svg))
			throw new Error(`${name} didn't come back as an SVG`);
		// Some collections have two icons with one name
		files.push({
			name: files.some((file) => file.name === name)
				? `${name}-${id}`
				: name,
			svg,
		});
	}
	return {
		set: slug,
		title,
		files,
		source: {
			url: `${site}/collection/${slug}/`,
			title,
			licence: licence?.[2] ?? `Unknown: check on SVG Repo`,
			licenceUrl: licence?.[1],
		},
	};
};
