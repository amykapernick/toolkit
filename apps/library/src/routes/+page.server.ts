import { fail } from '@sveltejs/kit';
import {
	iconSvgs,
	readLibrary,
	scanStatus,
	styleOf,
	search,
	slug,
	updateLibrary
} from '#lib/server/library.ts';
import { setIconRole } from '#lib/server/owners.ts';
import { resync } from '#lib/server/sync.ts';
import type { Collection } from '#lib/server/library.ts';
import type { Actions, PageServerLoad } from './$types';

const pageSize = 120;

export const load: PageServerLoad = async ({ url }) => {
	// Choosing an icon for a role: /?for=flavour/joey&role=close starts by searching for the role
	const role = url.searchParams.get(`role`) ?? ``;
	const filters = {
		q: url.searchParams.get(`q`) ?? role.replaceAll(`-`, ` `),
		set: url.searchParams.get(`set`) ?? ``,
	};
	// Several styles can be chosen. Each shows how many icons the search finds in it
	const styles = url.searchParams.getAll(`style`);
	const found = search(filters);
	const styleCounts = Object.groupBy(found, (id) => styleOf(id) ?? ``);
	const ids = styles.length ? found.filter((id) => styles.includes(styleOf(id) ?? ``)) : found;
	const pages = Math.max(1, Math.ceil(ids.length / pageSize));
	const page = Math.min(pages, Math.max(1, Number(url.searchParams.get(`page`)) || 1));
	const shown = ids.slice((page - 1) * pageSize, page * pageSize);
	const { tags } = readLibrary();
	const icons = await iconSvgs(shown);
	return {
		...filters,
		styles,
		styleCounts: Object.fromEntries(Object.entries(styleCounts).map(([style, matching]) => [style, matching?.length ?? 0])),
		choosing: { for: url.searchParams.get(`for`) ?? ``, role },
		page,
		pages,
		pageSize,
		scan: scanStatus(),
		total: ids.length,
		icons: shown.map((id) => ({
			id,
			svg: icons.get(id) ?? ``,
			tags: tags[id] ?? [],
			style: styleOf(id),
		})),
	};
};

const defaultCollection = (name: string): Collection => ({
	name,
	icons: [],
	style: { colour: `currentColor`, stroke: ``, size: `` },
	format: `files`,
});

export const actions: Actions = {
	role: async ({ request }) => {
		const form = await request.formData();
		const ref = String(form.get(`for`) ?? ``);
		try {
			return {
				message: `Saved`,
				...setIconRole(ref, String(form.get(`role`) ?? ``).trim(), String(form.get(`id`) ?? ``)),
				saved: ref,
			};
		}
		catch (problem) {
			return fail(400, { error: (problem as Error).message });
		}
	},

	tags: async ({ request }) => {
		const form = await request.formData();
		const id = String(form.get(`id`));
		const tags = [
			...new Set(
				String(form.get(`tags`))
					.split(`,`)
					.map((tag) => tag.trim().toLowerCase())
					.filter(Boolean)
			),
		];
		updateLibrary((library) => {
			if (tags.length) library.tags[id] = tags;
			else delete library.tags[id];
		});
		return { message: `Saved tags` };
	},

	membership: async ({ request }) => {
		const form = await request.formData();
		const id = String(form.get(`id`));
		const chosen = form.getAll(`collections`).map(String);
		const changed: string[] = [];
		updateLibrary(({ collections }) => {
			for (const [name, collection] of Object.entries(collections)) {
				const has = collection.icons.includes(id);
				if (has === chosen.includes(name)) continue;
				collection.icons = has
					? collection.icons.filter((icon) => icon !== id)
					: [...collection.icons, id];
				changed.push(name);
			}
		});
		return { message: `Saved collections`, ...resync(changed) };
	},

	collect: async ({ request }) => {
		const form = await request.formData();
		const ids = form.getAll(`ids`).map(String);
		const name = String(form.get(`collection`) ?? ``).trim();
		if (!ids.length) return fail(400, { error: `Select some icons first` });
		if (!name) return fail(400, { error: `Choose or name a collection` });
		const { collections } = readLibrary();
		const key =
			Object.keys(collections).find(
				(existing) =>
					existing === name || collections[existing].name === name
			) ?? slug(name);
		if (!key)
			return fail(400, {
				error: `Give the collection a name with letters or numbers in it`,
			});
		updateLibrary((library) => {
			const collection = (library.collections[key] ??=
				defaultCollection(name));
			collection.icons = [...new Set([...collection.icons, ...ids])];
		});
		return {
			message: `Added ${ids.length} to ${collections[key]?.name ?? name}`,
			...resync([key]),
		};
	},
};
