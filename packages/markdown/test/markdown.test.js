import { describe, expect, it } from 'vitest';
import { excerpt, renderMarkdown, tableOfContents, videoEmbed } from '../src/index.js';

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
