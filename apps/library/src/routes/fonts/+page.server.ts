import { fail } from '@sveltejs/kit';
import {
	addFontFiles,
	addFromFontsource,
	fontsourceCategories,
	installedFonts,
	installFont,
	listFonts,
	searchFontsource,
	uninstallFont
} from '#lib/server/fonts.ts';
import { slug } from '#lib/server/library.ts';
import { fontUsage } from '#lib/server/owners.ts';
import type { Actions, PageServerLoad } from './$types';

const shown = 40;

export const load: PageServerLoad = async ({ url }) => {
	const q = url.searchParams.get(`q`) ?? ``;
	const category = url.searchParams.get(`category`) ?? ``;
	const fonts = listFonts();
	const ids = new Set(fonts.map((font) => font.id));
	let results: { id: string; family: string; category: string; weights: number[]; styles: string[]; added: boolean }[] = [];
	let total = 0;
	let searchError = ``;
	if (q || category) {
		try {
			const found = await searchFontsource(q, category);
			total = found.length;
			results = found.slice(0, shown).map(({ id, family, category: kind, weights, styles }) => ({ id, family, category: kind, weights, styles, added: ids.has(slug(family)) }));
		}
		catch (problem) {
			searchError = `Couldn’t search Fontsource: ${(problem as Error).message}`;
		}
	}
	const installed = installedFonts();
	return {
		q,
		category,
		categories: fontsourceCategories(),
		fonts: fonts.map((font) => ({ ...font, installed: installed.includes(font.id) })),
		usage: fontUsage(),
		results,
		total,
		searchError,
	};
};

const each = async (request: Request, work: (id: string) => unknown, done: string) => {
	const ids = (await request.formData()).getAll(`ids`).map(String);
	if (!ids.length) return fail(400, { error: `Select some fonts first` });
	const problems: string[] = [];
	for (const id of ids) {
		try {
			await work(id);
		}
		catch (problem) {
			problems.push(`${id}: ${(problem as Error).message}`);
		}
	}
	if (problems.length) return fail(500, { error: problems.join(`; `) });
	return { message: `${done} ${ids.length} ${ids.length === 1 ? `font` : `fonts`}` };
};

export const actions: Actions = {
	add: async ({ request }) => {
		const form = await request.formData();
		const weights = form.getAll(`weights`).map(String);
		const styles = form.getAll(`styles`).map(String);
		if (!weights.length || !styles.length) return fail(400, { error: `Choose at least one weight and style` });
		try {
			const { family, added } = await addFromFontsource(String(form.get(`id`)), weights, styles);
			return { message: `Added ${family}: ${added} ${added === 1 ? `file` : `files`}` };
		}
		catch (problem) {
			return fail(400, { error: (problem as Error).message });
		}
	},
	upload: async ({ request }) => {
		const form = await request.formData();
		const files = form.getAll(`files`).filter((file): file is File => file instanceof File && file.size > 0);
		try {
			const buffers = await Promise.all(files.map(async (file) => Buffer.from(await file.arrayBuffer())));
			const { family } = await addFontFiles(buffers, String(form.get(`family`) ?? ``).trim());
			return { message: `Added ${files.length} ${files.length === 1 ? `file` : `files`} to ${family}` };
		}
		catch (problem) {
			return fail(400, { error: (problem as Error).message });
		}
	},
	install: ({ request }) => each(request, installFont, `Installed`),
	uninstall: ({ request }) => each(request, uninstallFont, `Uninstalled`),
};
