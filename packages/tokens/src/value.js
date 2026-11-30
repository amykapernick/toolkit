// What a flavour's override can be: a hex colour, a palette shade (navy/light), or a mix of two of those
import { mixOklab } from './colour.js';

const HEX = /^#[0-9a-f]{6}$/i;
const MIX = /^mix\(\s*([^,()]+?)\s*,\s*([^,()]+?)\s*,\s*(\d{1,3})%\s*\)$/i;

/** The hex colour a value comes out as */
export const resolveValue = (value, palette) => {
	if (HEX.test(value)) return value.toLowerCase();
	const mixed = MIX.exec(value);
	if (mixed && Number(mixed[3]) <= 100) return mixOklab(resolveValue(mixed[1], palette), resolveValue(mixed[2], palette), Number(mixed[3]) / 100);
	const [hue, shade] = String(value).split(`/`);
	if (palette[hue]?.[shade]) return palette[hue][shade];
	throw new Error(`"${value}" isn't a hex colour, a palette shade or a mix`);
};
