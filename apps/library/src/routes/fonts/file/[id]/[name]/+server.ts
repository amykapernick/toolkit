import { readFileSync } from 'node:fs';
import { error } from '@sveltejs/kit';
import { fontPath } from '#lib/server/fonts.ts';
import type { RequestHandler } from './$types';

const types: Record<string, string> = { ttf: `font/ttf`, otf: `font/otf`, woff2: `font/woff2` };

/** One of a family's files, for previews and downloads (?download) */
export const GET: RequestHandler = ({ params, url }) => {
	const path = fontPath(params.id, params.name);
	if (!path) error(404, `No font file ${params.id}/${params.name}`);
	return new Response(readFileSync(path), {
		headers: {
			'content-type': types[params.name.split(`.`).at(-1) ?? ``] ?? `application/octet-stream`,
			...(url.searchParams.has(`download`) ? { 'content-disposition': `attachment; filename="${params.id}-${params.name}"` } : {}),
		},
	});
};
