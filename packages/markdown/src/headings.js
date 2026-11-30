import { createSlugger } from '@amykapernick/utils';

/**
 * Starts headings at a level, so they fit under the page's own heading, and closes gaps (an h2 then
 * an h4 becomes an h2 then an h3).
 */
export const headingLevels = (start = 2) => () => {
	let levels = [];
	return {
		name: `heading-levels`,
		before(root) {
			levels = [];
			const found = [];
			const find = (node) => {
				if (node.type === `heading`) found.push(node.depth);
				node.children?.forEach(find);
			};
			find(root);
			const shift = start - Math.min(...found);
			let previous = start - 1;
			for (const depth of found) {
				previous = Math.max(start, Math.min(depth + shift, previous + 1, 6));
				levels.push(previous);
			}
		},
		heading(node, ctx) {
			const depth = levels.shift();
			if (depth && depth !== node.depth) ctx.setField(node, `depth`, depth);
		},
	};
};

/** Adds ids to headings, and collects them. Astro does this itself */
export const headings = (found) => () => {
	const slug = createSlugger();
	return {
		name: `headings`,
		element: {
			filter: [`h1`, `h2`, `h3`, `h4`, `h5`, `h6`],
			visit(node, ctx) {
				// The footnotes heading already has one, which its links use
				if (node.properties?.id) return;
				const content = ctx.textContent(node);
				const entry = { text: content, depth: Number(node.tagName[1]), slug: slug(content) };
				found.push(entry);
				ctx.setProperty(node, `id`, entry.slug);
			},
		},
	};
};
