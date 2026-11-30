import { markdownToHtml } from 'satteri';
import { parse } from 'yaml';
import { abbreviations } from './abbreviations.js';
import { callouts, codeScroll, codeTitles, tables } from './blocks.js';
import { headingLevels, headings } from './headings.js';
import { images } from './images.js';
import { externalLinks, figures, placeholders, videos } from './plugins.js';

export { abbreviations } from './abbreviations.js';
export { callouts, codeScroll, codeTitles, tables } from './blocks.js';
export { headingLevels } from './headings.js';
export { images } from './images.js';
export { externalLinks, figures, placeholders, videos } from './plugins.js';
export { tableOfContents } from './toc.js';
export { videoEmbed } from './video.js';

/**
 * @typedef {object} Options
 * @property {Record<string, string>} [values] fill in {{placeholders}}
 * @property {Record<string, string>} [abbreviations] short to long
 * @property {number} [startLevel] the first heading's level. 2, as the page has its own h1
 * @property {(src: string, context: { alt: string, fileURL?: URL }) => unknown} [images] see markdownImages in @amykapernick/images
 */

/**
 * The standard plugins. In Astro: `markdown: { processor: satteri(markdown()), syntaxHighlight: 'prism' }`
 * @param {Options} [options]
 */
export const markdown = ({ values, abbreviations: list, startLevel = 2, images: find } = {}) => ({
	mdastPlugins: [...(values ? [placeholders(values)] : []), headingLevels(startLevel), codeTitles],
	hastPlugins: [videos, figures, callouts, codeScroll, tables, ...(list ? [abbreviations(list)] : []), externalLinks, ...(find ? [images(find)] : [])],
});

/**
 * Markdown to HTML anywhere else, like content from a CMS. Anything unsafe is taken out, so HTML in
 * the markdown only works if it's `trusted`.
 * @param {string} source
 * @param {Options & { trusted?: boolean, fileURL?: URL }} [options]
 * @returns {Promise<{ html: string, headings: { text: string, depth: number, slug: string }[], frontmatter: Record<string, any> }>}
 */
export const renderMarkdown = async (source, { trusted = false, fileURL, ...options } = {}) => {
	const { highlight } = await import(`./highlight.js`);
	const { mdastPlugins, hastPlugins } = markdown(options);
	const found = [];
	const clean = trusted ? [] : [(await import(`./sanitise.js`)).sanitise];
	const { html, frontmatter } = await markdownToHtml(source, {
		mdastPlugins,
		hastPlugins: [...clean, ...hastPlugins, headings(found), highlight],
		features: { rawHtml: !trusted },
		fileURL,
	});
	return { html, headings: found, frontmatter: frontmatter?.kind === `yaml` ? parse(frontmatter.value) ?? {} : {} };
};

/** What comes before <!-- excerpt -->, or the first paragraph */
export const excerpt = (source) => {
	const [before, after] = source.split(`<!-- excerpt -->`);
	return (after === undefined ? source.trim().split(/\n\s*\n/).find((block) => !/^[#>*\-`|!]/.test(block)) ?? `` : before).trim();
};
