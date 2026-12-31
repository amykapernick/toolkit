import { fontCss, listFonts } from '#lib/server/fonts.ts';
import { readConfig } from '#lib/server/library.ts';
import type { RequestHandler } from './$types';

/** @font-face rules for every font in the library */
export const GET: RequestHandler = () => {
	const css = readConfig().library
		? listFonts()
			.map(({ id, family }) => fontCss(id, family, `/fonts/file/${id}`))
			.join(`\n`)
		: ``;
	return new Response(css, { headers: { 'content-type': `text/css`, 'cache-control': `no-cache` } });
};
