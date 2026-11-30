import { readFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import { mdxToJs } from 'satteri';
import { markdown, renderMarkdown } from './index.js';

/**
 * For projects without Astro. `.md` imports give { html, headings, frontmatter }, and `.mdx` a
 * component for `jsxImportSource`. Markdown in the project is trusted unless it says otherwise.
 * @param {import('./index.js').Options & { trusted?: boolean, jsxImportSource?: string }} [options]
 */
export default function markdownFiles({ jsxImportSource = `react`, trusted = true, ...options } = {}) {
	return {
		name: `toolkit-markdown`,
		enforce: `pre`,
		async load(id) {
			const [file, query] = id.split(`?`);
			if (query || !/\.mdx?$/.test(file)) return null;
			const source = await readFile(file, `utf8`);
			const fileURL = pathToFileURL(file);
			if (file.endsWith(`.md`)) return `export default ${JSON.stringify(await renderMarkdown(source, { ...options, trusted, fileURL }))};`;

			const { highlight } = await import(`./highlight.js`);
			const { mdastPlugins, hastPlugins } = markdown(options);
			const { code } = await mdxToJs(source, { mdastPlugins, hastPlugins: [...hastPlugins, highlight], jsxImportSource, fileURL });
			return { code, moduleType: `js` };
		},
	};
}
