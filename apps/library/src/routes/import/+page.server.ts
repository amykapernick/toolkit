import { existsSync } from 'node:fs';
import { fail } from '@sveltejs/kit';
import { addIcons, readFolder, updateLibrary } from '#lib/server/library.ts';
import { importCollection } from '#lib/server/svgrepo.ts';
import type { Actions } from './$types';

const setName = (form: FormData) => String(form.get(`set`) ?? ``).trim();

export const actions: Actions = {
	upload: async ({ request }) => {
		const form = await request.formData();
		const set = setName(form);
		const files = form
			.getAll(`files`)
			.filter(
				(file): file is File => file instanceof File && file.size > 0
			);
		if (!set)
			return fail(400, { upload: true, error: `Give the set a name` });
		if (!files.length)
			return fail(400, { upload: true, error: `Choose some SVG files` });
		const added = addIcons(
			set,
			await Promise.all(
				files.map(async (file) => ({
					name: file.name,
					svg: await file.text(),
				}))
			)
		);
		return {
			upload: true,
			message: `Added ${added.length} icons to ${set}`,
		};
	},

	folder: async ({ request }) => {
		const form = await request.formData();
		const set = setName(form);
		const folder = String(form.get(`folder`) ?? ``).trim();
		if (!set)
			return fail(400, { folder: true, error: `Give the set a name` });
		if (!existsSync(folder))
			return fail(400, {
				folder: true,
				error: `There’s no folder at ${folder}`,
			});
		const added = addIcons(set, readFolder(folder));
		return {
			folder: true,
			message: `Added ${added.length} icons to ${set}`,
		};
	},

	svgrepo: async ({ request }) => {
		const url = String((await request.formData()).get(`url`) ?? ``).trim();
		try {
			const { set, files, source } = await importCollection(url);
			const added = addIcons(set, files);
			updateLibrary((library) => {
				library.sources[set] = source;
			});
			return {
				svgrepo: true,
				message: `Added ${added.length} icons to ${set}. Their licence is ${source.licence}: check it before using them`,
				set,
			};
		}
		catch (problem) {
			return fail(400, {
				svgrepo: true,
				error: (problem as Error).message,
			});
		}
	},
};
