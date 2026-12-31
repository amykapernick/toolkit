// What kind of icon it is. The set's folder names say for most sets (outline-24, solid, duotone);
// otherwise the SVG does: strokes with no fill are outline, see-through parts are duotone, and
// several colours are full colour

export const iconStyles = {
	outline: `Outline`,
	filled: `Filled`,
	monochrome: `Monochrome`,
	duotone: `Duotone`,
	colour: `Full colour`,
	emoji: `Emoji`,
} as const;
export type IconStyle = keyof typeof iconStyles;

// Checked in this order, against the folders (never the icon's own name: `color-picker` isn't colour).
// A style word beats emoji, so `emoji/outline` is outline
const hints: [IconStyle, RegExp][] = [
	[`duotone`, /duo-?tones?|two-?tones?|bulk/],
	[`outline`, /\b(outlined?|lined?|lines|linear|stroke|light|thin|regular|broken)\b/],
	[`filled`, /\b(solid|fill|filled|glyphs?)\b/],
	[`emoji`, /emoji|openmoji|twemoji/],
	[`colour`, /multi-?c|colou?r|flat|pale|isometric|pixel/],
];

const plain = /^(none|currentcolor|inherit|transparent|context-fill|context-stroke)$/;

const values = (svg: string, property: string) =>
	[...svg.matchAll(new RegExp(`${property}\\s*[:=]\\s*["']?([^"';>}\\s]+)`, `gi`))].map(([, value]) =>
		value.toLowerCase()
	);

/** The colours an icon sets itself (not none or currentColor) */
export const colours = (svg: string) =>
	new Set(
		[...values(svg, `fill`), ...values(svg, `stroke`)].filter((value) => !plain.test(value) && !value.startsWith(`url(`))
	);

/** Full colour icons and emoji keep their own colours; the rest take the colour they're given */
export const takesColour = (style?: string) => style !== `colour` && style !== `emoji`;

/** `id` is set/folders/name */
export const iconStyle = (id: string, svg: string): IconStyle => {
	const folders = id.split(`/`).slice(0, -1).join(` `).replaceAll(`-`, ` `);
	for (const [style, hint] of hints) if (hint.test(folders.replaceAll(` `, `-`)) || hint.test(folders)) return style;

	const fills = values(svg, `fill`);
	const strokes = values(svg, `stroke`);
	if (colours(svg).size > 1 || /<(linear|radial)Gradient/i.test(svg)) return `colour`;
	if (/(fill-)?opacity\s*[:=]\s*["']?0?\.\d/i.test(svg)) return `duotone`;
	const stroked = strokes.some((value) => value !== `none`);
	if (!stroked) return `filled`;
	// Shapes with no fill of their own take the SVG's, so `fill="none"` on the SVG, a group around them, or every shape makes outlines
	const rootFill = /<(svg|g)\b[^>]*\sfill=["']none/i.test(svg);
	const shapes = svg.match(/<(path|circle|rect|ellipse|polygon)\b/gi)?.length ?? 0;
	const unfilled = fills.filter((value) => value === `none`).length;
	const filledShapes = fills.length - unfilled;
	return !filledShapes && (rootFill || unfilled >= shapes) ? `outline` : `monochrome`;
};
