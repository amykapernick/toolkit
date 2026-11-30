import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { build } from 'vite';
import { describe, expect, it } from 'vitest';
import { excerpt, renderMarkdown, tableOfContents, videoEmbed } from '../src/index.js';
import { notionBlocks, notionToMarkdown } from '../src/notion.js';
import markdownFiles from '../src/vite.js';

const html = async (source, options) => (await renderMarkdown(source, options)).html;

describe(`renderMarkdown`, () => {
	it(`marks links to other sites, and only those`, async () => {
		expect(await html(`[a](https://example.com)`)).toMatch(/<a href="https:\/\/example\.com" target="_blank" rel="noopener">a<span class="sr-only"> \(opens in a new tab\)<\/span><\/a>/);
		expect(await html(`[a](/about)`)).not.toContain(`_blank`);
	});

	it(`captions an image by its title, without a paragraph around it`, async () => {
		const result = await html(`![A quokka](q.jpg "On Rottnest")`);
		expect(result).toMatch(/^<figure><img[^>]*alt="A quokka"[^>]*><figcaption>On Rottnest<\/figcaption><\/figure>/);
		expect(result).toContain(`loading="lazy"`);
		expect(result).not.toContain(`<p>`);
		expect(await html(`![A quokka](q.jpg)`)).not.toContain(`figure`);
		expect(await html(`Text ![A quokka](q.jpg "x")`)).not.toContain(`figure`);
	});

	it(`embeds a video on its own, with a title`, async () => {
		expect(await html(`[My talk](https://youtu.be/abc)`)).toMatch(/<iframe[^>]*src="https:\/\/www\.youtube-nocookie\.com\/embed\/abc"[^>]*title="My talk"/);
		expect(await html(`Watch [my talk](https://youtu.be/abc) first`)).not.toContain(`iframe`);
	});

	it(`gives headings unique ids and lists them`, async () => {
		const { html: result, headings } = await renderMarkdown(`## Setup\n\n### Setup`);
		expect(result).toContain(`<h2 id="setup">`);
		expect(result).toContain(`<h3 id="setup-2">`);
		expect(tableOfContents(headings)).toEqual([{ heading: `Setup`, link: `setup`, items: [{ heading: `Setup`, link: `setup-2` }] }]);
		expect((await renderMarkdown(`## Setup`)).headings[0].slug).toBe(`setup`);
	});

	it(`highlights known languages and escapes the rest`, async () => {
		const js = await html(`\`\`\`js\nconst a = "<b>";\n\`\`\``);
		expect(js).toContain(`class="language-javascript"`);
		expect(js).toContain(`<span class="token keyword">const</span>`);
		expect(js).not.toContain(`<b>`);
		expect(await html(`\`\`\`nope\n<b>\n\`\`\``)).not.toContain(`<b>`);
	});

	it(`fills placeholders, leaving unknown ones`, async () => {
		const result = await html(`Hi {{name}} {{other}} [x]({{url}})`, { values: { name: `Amy`, url: `/a` } });
		expect(result).toContain(`Hi Amy {{other}}`);
		expect(result).toContain(`href="/a"`);
	});
});

describe(`blocks`, () => {
	it(`starts headings at a level and closes gaps`, async () => {
		const levels = async (source, options) => (await renderMarkdown(source, options)).headings.map(({ depth }) => depth);
		expect(await levels(`# A\n\n### B\n\n# C`)).toEqual([2, 3, 2]);
		expect(await levels(`### A\n\n###### B\n\n### C`)).toEqual([2, 3, 2]);
		expect(await levels(`# A\n\n## B`, { startLevel: 1 })).toEqual([1, 2]);
	});

	it(`makes callouts, and leaves other quotes`, async () => {
		expect(await html(`> [!WARNING]\n> Hot`)).toContain(`<div class="tk-notice" data-tone="warning"><p><strong>Warning</strong></p><p>Hot</p></div>`);
		expect(await html(`> [!tip] Try this\n> **Yes**\n>\n> More`)).toContain(`<p><strong>Try this</strong></p><p><strong>Yes</strong></p><p>More</p>`);
		expect(await html(`> [!NOPE]\n> Hi`)).toContain(`<blockquote>`);
	});

	it(`titles code`, async () => {
		expect(await html(`\`\`\`js title="a.js" caption="Where"\nx\n\`\`\``)).toMatch(/<figure><figcaption><code>a\.js<\/code> Where<\/figcaption><pre class="language-javascript"/);
		expect(await html(`\`\`\`js\nx\n\`\`\``)).not.toContain(`figure`);
		expect(await html(`\`\`\`nope\nx\n\`\`\``)).toContain(`<pre tabindex="0">`);
	});

	it(`makes tables scroll, named by a caption or heading`, async () => {
		const source = `| a |\n| - |\n| b |`;
		const captioned = await html(`${source}\n\nTable: The *caption*`);
		expect(captioned).toContain(`aria-label="The caption"><table><caption>The <em>caption</em></caption>`);
		expect(captioned).not.toContain(`Table:`);
		expect(await html(`## Data\n\n${source}`)).toContain(`<div class="tk-table" role="group" tabindex="0" aria-label="Data">`);
	});

	it(`explains an abbreviation once, unless the writing does`, async () => {
		const abbreviations = { WCAG: `Web Content Accessibility Guidelines` };
		const abbr = `<abbr title="${abbreviations.WCAG}">WCAG</abbr>`;
		expect(await html(`## WCAG\n\nWCAG, WCAGS, \`WCAG\`, [WCAG](/) and WCAG.`, { abbreviations }))
			.toContain(`<p>${abbr} (${abbreviations.WCAG}), WCAGS, <code>WCAG</code>, <a href="/">WCAG</a> and ${abbr}.</p>`);
		expect(await html(`The web content accessibility guidelines (WCAG).`, { abbreviations })).toContain(`(${abbr}).`);
	});

	it(`uses pictures for images it's given`, async () => {
		const images = (src) => (src === `a.jpg` ? { sources: [{ type: `image/avif`, srcset: `a.avif 10w` }], img: { src: `/a.jpg`, alt: `A`, loading: `lazy` } } : null);
		expect(await html(`![A](a.jpg "Title") and ![B](b.jpg)`, { images })).toMatch(/<picture><source type="image\/avif" srcset="a.avif 10w"><img src="\/a.jpg" alt="A" loading="lazy" title="Title"><\/picture> and <img src="b.jpg" alt="B">/);
	});
});

describe(`untrusted content`, () => {
	it.each([
		[`<script>alert(1)</script>`, /script|alert/],
		[`<img src=x onerror=alert(1)>`, /onerror/],
		[`[x](javascript:alert(1))`, /javascript/],
		[`<a href="java&#115;cript:alert(1)">x</a>`, /javascript|href/],
		[`<iframe src="https://example.com"></iframe>`, /iframe/],
		[`<p style="position:fixed" id="main" class="x">x</p>`, /style|id=|class/],
		[`<svg onload=alert(1)><use href="#x"/></svg>`, /svg|onload/],
		[`<form action="/x"><button formaction="javascript:alert(1)">x</button></form>`, /form|button/],
	])(`%s`, async (source, bad) => expect(await html(source)).not.toMatch(bad));

	it(`keeps what the plugins add, and footnotes working`, async () => {
		const result = await html(`[My talk](https://youtu.be/abc)\n\nx[^1]\n\n[^1]: Note`);
		expect(result).toContain(`<iframe`);
		expect(result).toContain(`href="#user-content-fn-1"`);
		expect(result).toContain(`<li id="user-content-fn-1">`);
	});

	it(`keeps HTML when it's trusted`, async () => expect(await html(`<section id="a">x</section>`, { trusted: true })).toContain(`<section id="a">`));
});

it(`reads frontmatter`, async () => expect((await renderMarkdown(`---\ntitle: Hi\n---\nx`)).frontmatter).toEqual({ title: `Hi` }));

it(`imports .md and .mdx through Vite`, async () => {
	const dir = await mkdtemp(join(tmpdir(), `markdown-`));
	await writeFile(join(dir, `a.md`), `---\ntitle: Hi\n---\n## Top`);
	await writeFile(join(dir, `b.mdx`), `export const year = 2026;\n\n> [!NOTE]\n> {year}`);
	await writeFile(join(dir, `entry.js`), `export { default as a } from './a.md'; export { default as B } from './b.mdx';`);
	await build({ root: dir, configFile: false, logLevel: `silent`, plugins: [markdownFiles()], build: { lib: { entry: join(dir, `entry.js`), formats: [`es`], fileName: () => `entry.mjs` }, rolldownOptions: { external: [/^react/] }, outDir: join(import.meta.dirname, `../dist-test`) } });
	const { a, B } = await import(join(import.meta.dirname, `../dist-test/entry.mjs`));
	const { renderToStaticMarkup } = await import(`react-dom/server`);
	expect(a).toMatchObject({ frontmatter: { title: `Hi` }, headings: [{ slug: `top` }] });
	expect(renderToStaticMarkup(B({}))).toContain(`<div class="tk-notice" data-tone="info"><p><strong>Note</strong></p>`);
	await Promise.all([dir, join(import.meta.dirname, `../dist-test`)].map((path) => rm(path, { recursive: true })));
});

describe(`notionToMarkdown`, () => {
	const rich = (plain_text, annotations = {}, href = null) => ({ plain_text, annotations, href });
	const block = (type, value, children) => ({ type, [type]: value, children, has_children: Boolean(children) });

	it(`formats text`, async () => {
		expect(await notionToMarkdown([block(`paragraph`, { rich_text: [rich(`Hi `), rich(`bold `, { bold: true }), rich(`a*b`), rich(`link`, {}, `https://example.com/a_(b)`)] })]))
			.toBe(`Hi **bold** a\\*b[link](https://example.com/a_%28b%29)`);
	});

	it(`nests and numbers lists`, async () => {
		const item = (text, children) => block(`numbered_list_item`, { rich_text: [rich(text)] }, children);
		expect(await notionToMarkdown([item(`One`, [block(`bulleted_list_item`, { rich_text: [rich(`In`)] })]), item(`Two`), block(`divider`, {}), item(`One`)]))
			.toBe(`1. One\n   - In\n2. Two\n\n---\n\n1. One`);
	});

	it(`makes callouts, code, tables and images`, async () => {
		const cells = (...texts) => ({ type: `table_row`, table_row: { cells: texts.map((text) => [rich(text)]) } });
		expect(await notionToMarkdown([
			block(`callout`, { icon: { emoji: `⚠️` }, rich_text: [rich(`Hot`)] }),
			block(`code`, { language: `javascript`, rich_text: [rich(`a < b`)], caption: [rich(`Why`)] }),
			block(`table`, { has_column_header: true }, [cells(`A`, `B`), cells(`1`, `x|y`)]),
			block(`image`, { type: `file`, file: { url: `https://temporary` }, caption: [rich(`Alt`)] }),
		], { image: async () => `/saved.jpg` })).toBe([
			`> [!WARNING]\n> Hot`,
			`\`\`\`javascript caption="Why"\na < b\n\`\`\``,
			`| A | B |\n| --- | --- |\n| 1 | x\\|y |`,
			`![Alt](/saved.jpg)`,
		].join(`\n\n`));
	});

	it(`gets every page of blocks, and their children`, async () => {
		const pages = { top: [{ results: [{ id: `a`, type: `toggle`, has_children: true }], has_more: true, next_cursor: `2` }, { results: [{ id: `b`, type: `divider` }], has_more: false }], a: [{ results: [{ id: `c`, type: `divider` }], has_more: false }] };
		const notion = { blocks: { children: { list: async ({ block_id, start_cursor }) => pages[block_id][start_cursor ? 1 : 0] } } };
		const blocks = await notionBlocks(notion, `top`);
		expect(blocks.map(({ id }) => id)).toEqual([`a`, `b`]);
		expect(blocks[0].children).toMatchObject([{ id: `c` }]);
	});
});

it(`finds an excerpt`, () => {
	expect(excerpt(`Intro.\n\n<!-- excerpt -->\n\nRest`)).toBe(`Intro.`);
	expect(excerpt(`# Title\n\nFirst.\n\nSecond.`)).toBe(`First.`);
	expect(excerpt(``)).toBe(``);
});

describe(`videoEmbed`, () => {
	it.each([
		[`https://www.youtube.com/watch?t=3&v=abc-1_2`, `youtube`, `abc-1_2`],
		[`https://youtu.be/abc`, `youtube`, `abc`],
		[`https://vimeo.com/123`, `vimeo`, `123`],
	])(`%s`, (url, provider, id) => {
		expect(videoEmbed(url).provider).toBe(provider);
		expect(videoEmbed(url).embedUrl).toMatch(new RegExp(`/${id}$`));
	});

	it(`ignores other sites`, () => expect(videoEmbed(`https://example.com/watch?v=abc`)).toBeNull());
});
