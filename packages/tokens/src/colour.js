// Colour maths, from wedding-template's utils/colours.cjs. Replaces the separate copies of
// luminance/contrast in house (contrast.ts), scavenger-hunt (theme.ts) and wedding.

const toRgb = (hex) => {
	let digits = hex.replace(/^#/, ``);
	if (digits.length === 3) digits = [...digits].map((c) => c + c).join(``);
	if (!/^[0-9a-f]{6}$/i.test(digits)) throw new Error(`"${hex}" isn't a hex colour`);
	return digits.match(/../g).map((part) => parseInt(part, 16) / 255);
};

const fromRgb = (rgb) => `#${rgb.map((v) => Math.round(v * 255).toString(16).padStart(2, `0`)).join(``)}`;

/** Mixes `amount` (0–1) of `other` into `hex` */
export const mix = (hex, other, amount) => {
	const b = toRgb(other);
	return fromRgb(toRgb(hex).map((v, i) => v * (1 - amount) + b[i] * amount));
};

/** WCAG 2 relative luminance, 0 (black) to 1 (white) */
export const luminance = (hex) => {
	const [r, g, b] = toRgb(hex).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
	return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

/** Contrast ratio between two colours, from 1 to 21 */
export const contrast = (a, b) => {
	const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
	return (light + 0.05) / (dark + 0.05);
};

/** Whichever of the two has more contrast on `background` */
export const textOn = (background, { white = `#ffffff`, black = `#0d0d0d` } = {}) =>
	(contrast(white, background) >= contrast(black, background) ? white : black);

/**
 * `hex` itself if it reaches `ratio` on every colour in `against`, otherwise the nearest mix
 * towards `towards` (black for light themes, white for dark) that does.
 */
export const readable = (hex, { against, towards, ratio = 4.5 }) => {
	for (let step = 0; step <= 100; step += 1) {
		const colour = mix(hex, towards, step / 100);
		if (against.every((other) => contrast(colour, other) >= ratio)) return colour;
	}
	throw new Error(`No mix of ${hex} towards ${towards} reaches ${ratio}:1 on ${against.join(`, `)}`);
};

const toLinear = (v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
const toGamma = (v) => (v <= 0.0031308 ? v * 12.92 : 1.055 * (v ** (1 / 2.4)) - 0.055);

/** OKLab, where distance is close to how different two colours look (https://bottosson.github.io/posts/oklab) */
export const toOklab = (hex) => {
	const [r, g, b] = toRgb(hex).map(toLinear);
	const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
	const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
	const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
	return [
		0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
		1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
		0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
	];
};

const fromOklab = ([L, a, b]) => {
	const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
	const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
	const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
	return fromRgb([
		4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
		-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
		-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
	].map((v) => Math.min(1, Math.max(0, toGamma(v)))));
};

/** How different two colours look: 0 is identical, under about 0.02 is hard to tell apart */
export const distance = (a, b) => {
	const other = toOklab(b);
	return Math.hypot(...toOklab(a).map((v, i) => v - other[i]));
};

/** Mixes `amount` (0–1) of `other` into `hex`, as color-mix(in oklab) does */
export const mixOklab = (hex, other, amount) => {
	const b = toOklab(other);
	return fromOklab(toOklab(hex).map((v, i) => v * (1 - amount) + b[i] * amount));
};

/** The palette's shades, closest to `hex` first */
export const nearest = (hex, palette) => Object.entries(palette)
	.flatMap(([hue, shades]) => Object.entries(shades).map(([shade, value]) => ({ hue, shade, value, distance: distance(hex, value) })))
	.sort((a, b) => a.distance - b.distance);
