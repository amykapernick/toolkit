import { error, fail, redirect } from '@sveltejs/kit';
import { deleteFont, fontCss, installedFonts, installFont, listFonts, uninstallFont } from '#lib/server/fonts.ts';
import { fontUsage, setFontRole } from '#lib/server/owners.ts';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = ({ params }) => {
	const font = listFonts().find((each) => each.id === params.id);
	if (!font) error(404, `No font called ${params.id}`);
	return {
		font,
		installed: installedFonts().includes(font.id),
		usage: fontUsage()[font.id] ?? [],
		css: fontCss(font.id, font.family, `/fonts/${font.id}`),
	};
};

const attempt = async (work: () => unknown, message: string) => {
	try {
		await work();
		return { message };
	}
	catch (problem) {
		return fail(400, { error: (problem as Error).message });
	}
};

export const actions: Actions = {
	install: ({ params }) => attempt(() => installFont(params.id), `Installed on this computer`),
	uninstall: ({ params }) => attempt(() => uninstallFont(params.id), `Uninstalled from this computer`),
	role: async ({ params, request }) => {
		const form = await request.formData();
		return attempt(() => setFontRole(String(form.get(`for`)), String(form.get(`role`) ?? ``).trim(), params.id), `Saved`);
	},
	delete: ({ params }) => {
		deleteFont(params.id);
		redirect(303, `/fonts`);
	},
};
