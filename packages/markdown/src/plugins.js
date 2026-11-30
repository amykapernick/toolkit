// Satteri plugins. The same list works in Astro and in renderMarkdown
import { createSlugger, fillPlaceholders } from '@amykapernick/utils';
import { videoEmbed } from './video.js';

const element = (tagName, properties, ...children) => ({ type: `element`, tagName, properties, children });
const text = (value) => ({ type: `text`, value });

/** The only thing in a paragraph, ignoring spaces around it */
const onlyChild = (paragraph) => {
	const content = paragraph.children.filter((child) => child.type !== `text` || child.value.trim());
	return content.length === 1 ? content[0] : null;
};

/** {{name}} in text and frontmatter becomes a value. Unknown names are left alone */
export const placeholders = (values) => ({
	name: `placeholders`,
	before(_, ctx) {
		const { astro } = ctx.data;
		if (astro?.frontmatter) astro.frontmatter = JSON.parse(fillPlaceholders(JSON.stringify(astro.frontmatter), values, (value) => JSON.stringify(value).slice(1, -1)));
	},
	text(node, ctx) {
		if (node.value.includes(`{{`)) ctx.setField(node, `value`, fillPlaceholders(node.value, values));
	},
	link(node, ctx) {
		if (node.url.includes(`{{`)) ctx.setField(node, `url`, fillPlaceholders(node.url, values));
	},
});

/** Links to other sites open in a new tab, and say so */
export const externalLinks = {
	name: `external-links`,
	element: {
		filter: [`a`],
		visit(node, ctx) {
			if (!/^https?:\/\//i.test(node.properties?.href ?? ``)) return;
			ctx.setProperty(node, `target`, `_blank`);
			ctx.setProperty(node, `rel`, `noopener`);
			ctx.appendChild(node, element(`span`, { className: [`sr-only`] }, text(` (opens in a new tab)`)));
		},
	},
};

/** An image with a title, alone in a paragraph, becomes a figure with the title as its caption */
export const figures = {
	name: `figures`,
	element: {
		filter: [`p`],
		visit(node, ctx) {
			const image = onlyChild(node);
			if (image?.tagName !== `img` || !image.properties?.title) return;
			const { title, ...properties } = image.properties;
			ctx.replaceNode(node, element(`figure`, {}, element(`img`, { loading: `lazy`, ...properties }), element(`figcaption`, {}, text(title))));
		},
	},
};

/** A YouTube or Vimeo link alone in a paragraph becomes the video. The link's text is its title */
export const videos = {
	name: `videos`,
	element: {
		filter: [`p`],
		visit(node, ctx) {
			const link = onlyChild(node);
			const video = link?.tagName === `a` && videoEmbed(link.properties?.href ?? ``);
			if (!video) return;
			ctx.replaceNode(node, element(`iframe`, { src: video.embedUrl, title: ctx.textContent(link), loading: `lazy`, allowfullscreen: true }));
		},
	},
};

/** Adds ids to headings, and collects them. Astro does this itself */
export const headings = (found) => () => {
	const slug = createSlugger();
	return {
		name: `headings`,
		element: {
			filter: [`h1`, `h2`, `h3`, `h4`, `h5`, `h6`],
			visit(node, ctx) {
				const content = ctx.textContent(node);
				const entry = { text: content, depth: Number(node.tagName[1]), slug: slug(content) };
				found.push(entry);
				ctx.setProperty(node, `id`, entry.slug);
			},
		},
	};
};
