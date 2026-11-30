/**
 * @typedef {{ src: string, width: number }} Size
 * @typedef {{ src: string, width: number, height: number, sources: { type: string, images: Size[] }[], placeholder: string | null }} Image
 * @typedef {object} Options
 * @property {string} alt empty for decoration
 * @property {string} [sizes] how wide it's shown, like `(width > 60rem) 50vw, 100vw`
 * @property {boolean} [priority] load straight away, for the main image at the top of a page
 * @property {{ media: string, image: Image }[]} [sources] different images for different screens, first match wins
 * @property {string} [fit] same as the image's object-fit, if it has one
 * @property {string} [position] same as the image's object-position, if it has one
 */

const srcset = (images) => images.map(({ src, width }) => `${src.replaceAll(` `, `%20`)} ${width}w`).join(`, `);

/**
 * What goes on each element of a <picture>, for a template to use.
 * @param {Image} image
 * @param {Options} options
 */
export const pictureAttributes = (image, { alt, sizes, priority = false, sources = [], fit = `cover`, position = `center` }) => {
	if (typeof alt !== `string`) throw new Error(`${image.src} needs alt text, or alt="" if it's decoration`);
	// Browsers that know "auto" use the size a lazy image is shown at, the rest use what follows
	const shown = sizes ?? `100vw`;
	const size = priority ? shown : `auto, ${shown}`;
	const all = (from, media) => from.sources.map(({ type, images }) => ({ ...(media && { media }), type, srcset: srcset(images), sizes: size, width: from.width, height: from.height }));

	const own = all(image);
	const fallback = own.pop();
	return {
		sources: [
			...sources.flatMap(({ media, image: other }) => (other.sources.length ? all(other, media) : [{ media, srcset: other.src, width: other.width, height: other.height }])),
			...own,
		],
		img: {
			src: image.src,
			...(fallback && { srcset: fallback.srcset, sizes: size }),
			alt,
			width: image.width,
			height: image.height,
			loading: priority ? `eager` : `lazy`,
			decoding: `async`,
			...(priority && { fetchpriority: `high` }),
			// The image covers it once it loads
			...(image.placeholder && !sources.length && { style: `background:url("${image.placeholder}") ${position}/${fit} no-repeat` }),
		},
	};
};

const escape = (value) => String(value).replaceAll(`&`, `&amp;`).replaceAll(`"`, `&quot;`).replaceAll(`<`, `&lt;`);
const tag = (name, attributes) => `<${name}${Object.entries(attributes).map(([key, value]) => ` ${key}="${escape(value)}"`).join(``)}>`;

/** The same as HTML, for anything without a component */
export const pictureHtml = (image, options) => {
	const { sources, img } = pictureAttributes(image, options);
	return `<picture>${sources.map((source) => tag(`source`, source)).join(``)}${tag(`img`, { ...img, ...options.attributes })}</picture>`;
};
