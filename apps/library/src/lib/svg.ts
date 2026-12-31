// String changes to an SVG for exporting it. Runs in the browser and on the server

export type Style = {
	colour?: string;
	stroke?: string | number | null;
	size?: string | number | null;
};

const rootTag = /<svg\b[^>]*>/;

const empty = (value: unknown) =>
	value === `` || value === undefined || value === null;

/** Sets an attribute on a tag, or removes it when `value` is empty */
const setAttr = (tag: string, name: string, value: unknown) => {
	const without = tag.replace(new RegExp(`\\s${name}="[^"]*"`), ``);
	if (empty(value)) return without;
	return without.replace(/^<svg\b/, `<svg ${name}="${value}"`);
};

const keep = /^(none|transparent|url\(.*)$/i;

/**
 * Changes the colour, stroke width and size. An empty value leaves that part as it is, except `size`,
 * where an empty value takes away `width` and `height` so the icon scales with its container.
 * `ownColours` (full colour icons and emoji) keeps the icon's colours whatever `colour` is
 */
export const styleSvg = (
	svg: string,
	{ colour = ``, stroke = ``, size = `` }: Style = {},
	ownColours = false
) => {
	let out = svg;
	if (colour && !ownColours) {
		out = out.replace(/\b(fill|stroke)="([^"]*)"/g, (match, attr, value) =>
			keep.test(value) ? match : `${attr}="${colour}"`
		);
		// A shape with no fill is black, so give the icon one
		const root = out.match(rootTag)?.[0] ?? ``;
		if (root && !/\sfill="/.test(root))
			out = out.replace(root, setAttr(root, `fill`, colour));
	}
	if (!empty(stroke))
		out = out.replace(
			/\bstroke-width="[^"]*"/g,
			`stroke-width="${stroke}"`
		);
	out = out.replace(rootTag, (root) =>
		setAttr(setAttr(root, `width`, size), `height`, size)
	);
	return out;
};

/** For React: attributes in camelCase and `className` */
export const toJsx = (svg: string) =>
	svg
		.replace(/\s([a-z]+(?:[-:][a-z]+)+)=/g, (match, name: string) =>
			/^(data|aria)-/.test(name)
				? match
				: ` ${name.replace(/[-:]([a-z])/g, (_, letter: string) => letter.toUpperCase())}=`
		)
		.replace(/\sclass=/g, ` className=`);

export const toDataUri = (svg: string) =>
	`data:image/svg+xml,${encodeURIComponent(svg)}`;

export const toCss = (svg: string) => `url("${toDataUri(svg)}")`;

/** One file of <symbol>s, used as <svg><use href="sprite.svg#name" /></svg> */
export const toSprite = (icons: { name: string; svg: string }[]) => {
	const symbols = icons.map(({ name, svg }) => {
		const viewBox = svg
			.match(rootTag)?.[0]
			.match(/\sviewBox="([^"]*)"/)?.[1];
		const inner = svg.replace(rootTag, ``).replace(/<\/svg>\s*$/, ``);
		return `<symbol id="${name}"${viewBox ? ` viewBox="${viewBox}"` : ``}>${inner}</symbol>`;
	});
	return `<svg xmlns="http://www.w3.org/2000/svg">\n${symbols.join(`\n`)}\n</svg>\n`;
};

/** The file name for each icon, made unique where two sets have one with the same name */
export const fileNames = (ids: string[]) => {
	const base = (id: string) => id.split(`/`).at(-1) ?? id;
	const counts = Object.groupBy(ids, base);
	return Object.fromEntries(
		ids.map((id) => [
			id,
			(counts[base(id)]?.length ?? 0) > 1
				? id.replaceAll(`/`, `-`)
				: base(id),
		])
	);
};
