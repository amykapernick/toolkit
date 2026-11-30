// Notion's API blocks as markdown
const escape = (value) => value.replace(/([\\`*_[\]<>|~#])/g, `\\$1`);

const wrap = (mark, value) => {
	// Markers have to touch the words
	const [, before, inner, after] = /^(\s*)([^]*?)(\s*)$/.exec(value);
	return inner ? `${before}${mark}${inner}${mark}${after}` : value;
};

/** @param {any[]} rich Notion's rich_text */
export const richText = (rich = []) => rich.map(({ plain_text: plain, href, annotations = {}, type, equation }) => {
	if (type === `equation`) return `\`${equation.expression}\``;
	let value = annotations.code ? `\`${plain}\`` : escape(plain);
	if (annotations.bold) value = wrap(`**`, value);
	if (annotations.italic) value = wrap(`_`, value);
	if (annotations.strikethrough) value = wrap(`~~`, value);
	return href ? `[${value}](${href.replaceAll(`(`, `%28`).replaceAll(`)`, `%29`)})` : value;
}).join(``);

const plain = (rich = []) => rich.map((part) => part.plain_text).join(``);
const indent = (value, by) => value.replace(/\n(?=.)/g, `\n${` `.repeat(by)}`);
const quote = (value) => value.split(`\n`).map((line) => `> ${line}`.trimEnd()).join(`\n`);
const fileUrl = (value) => value.external?.url ?? value.file?.url ?? ``;

const CALLOUTS = { '⚠️': `WARNING`, '🚨': `CAUTION`, '❗': `IMPORTANT`, '💡': `TIP`, '✅': `TIP` };
const LISTS = [`bulleted_list_item`, `numbered_list_item`, `to_do`];

const table = (block) => {
	const rows = (block.children ?? []).map((row) => row.table_row.cells.map((cell) => richText(cell).replaceAll(`\n`, `<br>`)));
	if (!rows.length) return ``;
	const line = (cells) => `| ${cells.join(` | `)} |`;
	const [head, ...body] = block.table.has_column_header ? rows : [rows[0].map(() => ` `), ...rows];
	return [line(head), line(head.map(() => `---`)), ...body.map(line)].join(`\n`);
};

const blockToMarkdown = async (block, options, number) => {
	const value = block[block.type] ?? {};
	const text = richText(value.rich_text);
	const inside = () => notionToMarkdown(block.children ?? [], options);
	const withInside = async (first, join = `\n\n`) => [first, await inside()].filter(Boolean).join(join);
	const item = async (marker) => indent(await withInside(`${marker} ${text.replaceAll(`\n`, `  \n`)}`, `\n`), marker.startsWith(`- [`) ? 2 : marker.length + 1);

	switch (block.type) {
		case `paragraph`: return withInside(text.replaceAll(`\n`, `  \n`));
		case `heading_1`: case `heading_2`: case `heading_3`: case `heading_4`: {
			const heading = `${`#`.repeat(Number(block.type.at(-1)))} ${text.replaceAll(`\n`, ` `)}`;
			return withInside(heading);
		}
		case `bulleted_list_item`: return item(`-`);
		case `numbered_list_item`: return item(`${number}.`);
		case `to_do`: return item(`- [${value.checked ? `x` : ` `}]`);
		case `quote`: return quote(await withInside(text));
		case `callout`: return quote(await withInside(`[!${CALLOUTS[value.icon?.emoji] ?? `NOTE`}]\n${text}`));
		case `toggle`: return `<details>\n<summary>${text}</summary>\n\n${await inside()}\n\n</details>`;
		case `code`: {
			const content = plain(value.rich_text);
			const fence = `\`\`\`${content.includes(`\`\`\``) ? `\`` : ``}`;
			const caption = plain(value.caption).replaceAll(`"`, `'`);
			return `${fence}${value.language === `plain text` ? `` : value.language}${caption ? ` caption="${caption}"` : ``}\n${content}\n${fence}`;
		}
		case `image`: {
			// Notion's own links stop working after an hour, so save them somewhere first
			const src = await (options.image?.(fileUrl(value), block) ?? fileUrl(value));
			return src ? `![${escape(plain(value.caption))}](${src})` : ``;
		}
		case `video`: case `embed`: case `bookmark`: case `link_preview`: {
			const url = value.url ?? fileUrl(value);
			return url ? `[${richText(value.caption) || escape(url)}](${url})` : ``;
		}
		case `file`: case `pdf`: case `audio`: return `[${richText(value.caption) || escape(value.name ?? `File`)}](${fileUrl(value)})`;
		case `divider`: return `---`;
		case `equation`: return `\`\`\`\n${value.expression}\n\`\`\``;
		case `table`: return table(block);
		case `child_page`: return options.page ? `[${escape(value.title)}](${options.page(block)})` : ``;
		default: return inside();
	}
};

/**
 * @param {any[]} blocks with their children, as notionBlocks gives
 * @param {{ image?: (url: string, block: any) => string | Promise<string>, page?: (block: any) => string }} [options]
 *   image saves an image and gives its new address; page gives a child page's address
 */
export const notionToMarkdown = async (blocks, options = {}) => {
	let out = ``;
	let number = 0;
	let previous;
	for (const block of blocks) {
		number = block.type === `numbered_list_item` ? number + 1 : 0;
		const value = await blockToMarkdown(block, options, number);
		if (!value) continue;
		// Items in the same list stay together
		out += `${out && (LISTS.includes(block.type) && previous === block.type ? `\n` : `\n\n`)}${value}`;
		previous = block.type;
	}
	return out;
};

/** Every block in a page, with children, from a @notionhq/client */
export const notionBlocks = async (notion, id) => {
	const blocks = [];
	let cursor;
	do {
		const page = await notion.blocks.children.list({ block_id: id, start_cursor: cursor });
		blocks.push(...page.results);
		cursor = page.has_more ? page.next_cursor : undefined;
	} while (cursor);
	for (const block of blocks) {
		if (block.has_children && block.type !== `child_page` && block.type !== `child_database`) block.children = await notionBlocks(notion, block.id);
	}
	return blocks;
};
