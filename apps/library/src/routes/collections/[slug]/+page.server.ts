import { error, fail, redirect } from '@sveltejs/kit';
import {
	hasIcon,
	styleOf,
	iconSvgs,
	readLibrary,
	updateConfig,
	updateLibrary
} from '#lib/server/library.ts';
import { resync, syncCollection } from '#lib/server/sync.ts';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ params }) => {
	const { collections, tags } = readLibrary();
	const collection = collections[params.slug];
	if (!collection) error(404, `No collection called ${params.slug}`);
	const found = collection.icons.filter(hasIcon);
	const icons = await iconSvgs(found);
	return {
		slug: params.slug,
		collection,
		icons: found
			.map((id) => ({
				id,
				svg: icons.get(id) ?? ``,
				tags: tags[id] ?? [],
				style: styleOf(id),
			})),
		missing: collection.icons.filter((id) => !hasIcon(id)),
	};
};

export const actions: Actions = {
	settings: async ({ request, params }) => {
		const form = await request.formData();
		const name = String(form.get(`name`)).trim();
		if (!name) return fail(400, { error: `Give the collection a name` });
		const folder = String(form.get(`folder`) ?? ``).trim();
		updateLibrary(({ collections }) => {
			const collection = collections[params.slug];
			collection.name = name;
			collection.format =
				form.get(`format`) === `sprite` ? `sprite` : `files`;
			const owner = String(form.get(`for`) ?? ``);
			if (owner) collection.for = owner;
			else delete collection.for;
			collection.style = {
				colour: String(form.get(`colour`) ?? ``).trim(),
				stroke: String(form.get(`stroke`) ?? ``).trim(),
				size: String(form.get(`size`) ?? ``).trim(),
			};
		});
		updateConfig(({ links }) => {
			if (folder) links[params.slug] = folder;
			else delete links[params.slug];
		});
		return { message: `Saved`, ...resync([params.slug]) };
	},

	sync: ({ params }) => {
		try {
			const { folder, written, removed, missing } = syncCollection(
				params.slug
			);
			return {
				message: `Synced to ${folder}: ${written.length} written, ${removed.length} removed${missing.length ? `. Missing from the library: ${missing.join(`, `)}` : ``}`,
			};
		}
		catch (problem) {
			return fail(400, { error: (problem as Error).message });
		}
	},

	remove: async ({ request, params }) => {
		const ids = (await request.formData()).getAll(`ids`).map(String);
		if (!ids.length) return fail(400, { error: `Select some icons first` });
		updateLibrary(({ collections }) => {
			collections[params.slug].icons = collections[
				params.slug
			].icons.filter((id) => !ids.includes(id));
		});
		return { message: `Removed ${ids.length}`, ...resync([params.slug]) };
	},

	delete: ({ params }) => {
		updateLibrary(({ collections }) => {
			delete collections[params.slug];
		});
		updateConfig(({ links }) => {
			delete links[params.slug];
		});
		redirect(303, `/`);
	},
};
