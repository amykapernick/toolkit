import { mkdirSync } from 'node:fs';
import { homedir } from 'node:os';
import { join, resolve } from 'node:path';
import { fail, redirect } from '@sveltejs/kit';
import { readConfig, updateConfig } from '#lib/server/library.ts';
import { init } from '../../hooks.server.ts';
import type { Actions } from './$types';

export const load = () => ({
	suggestion: join(homedir(), `OneDrive`, `Icons`),
	fromEnvironment: Boolean(process.env.LIBRARY_FOLDER || process.env.ICONS_LIBRARY),
});

export const actions: Actions = {
	default: async ({ request }) => {
		const folder = String((await request.formData()).get(`folder`) ?? ``)
			.trim()
			.replace(/^~(?=\/|$)/, homedir());
		if (!folder) return fail(400, { error: `Choose a folder` });
		try {
			mkdirSync(join(resolve(folder), `icons`), { recursive: true });
		}
		catch (problem) {
			return fail(400, {
				error: `Couldn’t use that folder: ${(problem as Error).message}`,
			});
		}
		updateConfig((config) => {
			config.library = resolve(folder);
		});
		if (readConfig().library) init();
		redirect(303, `/`);
	},
};
