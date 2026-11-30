import { markdownToHtml } from 'satteri';
import { externalLinks, figures, headings, placeholders, videos } from './plugins.js';

export { externalLinks, figures, placeholders, videos } from './plugins.js';
export { tableOfContents } from './toc.js';
export { videoEmbed } from './video.js';

/**
 * The standard plugins. In Astro: `markdown: { processor: satteri(markdown()), syntaxHighlight: 'prism' }`
 * @param {{ values?: Record<string, string> }} [options] values fill in {{placeholders}}
 */
export const markdown = ({ values } = {}) => ({
	mdastPlugins: values ? [placeholders(values)] : [],
	hastPlugins: [videos, figures, externalLinks],
});

/**
 * Markdown to HTML anywhere else, like content from a CMS. The HTML in it isn't sanitised, so only
 * use it on content you trust.
 * @returns {Promise<{ html: string, headings: { text: string, depth: number, slug: string }[] }>}
 */
export const renderMarkdown = async (source, options) => {
	const { highlight } = await import(`./highlight.js`);
	const { mdastPlugins, hastPlugins } = markdown(options);
	const found = [];
	const { html } = await markdownToHtml(source, { mdastPlugins, hastPlugins: [...hastPlugins, headings(found), highlight] });
	return { html, headings: found };
};

/** What comes before <!-- excerpt -->, or the first paragraph */
export const excerpt = (source) => {
	const [before, after] = source.split(`<!-- excerpt -->`);
	return (after === undefined ? source.trim().split(/\n\s*\n/).find((block) => !/^[#>*\-`|!]/.test(block)) ?? `` : before).trim();
};
