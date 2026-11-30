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
