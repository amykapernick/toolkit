import { element } from './hast.js';

/**
 * Responsive images. `find` is given each image's address and gives back what goes on its <picture>,
 * or null to leave it alone. See markdownImages in @amykapernick/images.
 */
export const images = (find) => ({
	name: `images`,
	element: {
		filter: [`img`],
		async visit(node, ctx) {
			const { src, alt = ``, title, ...rest } = node.properties ?? {};
			const picture = src && await find(decodeURI(src), { alt, fileURL: ctx.fileURL });
			if (!picture) return;
			const properties = ({ srcset, fetchpriority, ...others }) => ({ ...others, ...(srcset && { srcSet: srcset }), ...(fetchpriority && { fetchPriority: fetchpriority }) });
			ctx.replaceNode(node, element(
				`picture`,
				{},
				...picture.sources.map((source) => element(`source`, properties(source))),
				element(`img`, { ...rest, ...properties(picture.img), ...(title && { title }) })
			));
		},
	},
});
