import { error } from '@sveltejs/kit';
import { iconName, iconSvg, styleOf } from '#lib/server/library.ts';
import { takesColour } from '#lib/iconStyle.ts';
import { styleSvg } from '#lib/svg.ts';
import type { RequestHandler } from './$types';

/** One icon, styled by ?colour=&stroke=&size=. Used for downloading and dragging out */
export const GET: RequestHandler = ({ params, url }) => {
	const svg = iconSvg(params.id);
	if (!svg) error(404, `No icon called ${params.id}`);
	const style = {
		colour: url.searchParams.get(`colour`) ?? ``,
		stroke: url.searchParams.get(`stroke`) ?? ``,
		size: url.searchParams.get(`size`) ?? ``,
	};
	return new Response(styleSvg(svg, style, !takesColour(styleOf(params.id))), {
		headers: {
			'content-type': `image/svg+xml`,
			'content-disposition': `attachment; filename="${iconName(params.id)}.svg"`,
		},
	});
};
