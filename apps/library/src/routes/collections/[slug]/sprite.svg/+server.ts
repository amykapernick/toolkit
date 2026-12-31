import { error } from '@sveltejs/kit';
import { readLibrary } from '#lib/server/library.ts';
import { collectionFiles } from '#lib/server/sync.ts';
import type { RequestHandler } from './$types';

/** The collection as one sprite, whatever format it syncs as */
export const GET: RequestHandler = ({ params }) => {
	const collection = readLibrary().collections[params.slug];
	if (!collection) error(404, `No collection called ${params.slug}`);
	return new Response(
		collectionFiles({ ...collection, format: `sprite` })[`sprite.svg`],
		{
			headers: {
				'content-type': `image/svg+xml`,
				'content-disposition': `attachment; filename="${params.slug}.svg"`,
			},
		}
	);
};
