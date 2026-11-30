// From wedding-template. Needs sharp in the project.
// Build-time blurred image placeholders (like next/image's placeholder="blur").
//
//   import placeholder from '@img/photo.jpg?blur'
//
// gives a tiny data: URL (an SVG wrapping a ~16px WebP with a blur filter), small enough to inline
// as a CSS background while the real image loads. See src/components/blurImage.
import sharp from 'sharp';

const QUERY = `?blur`;
const PREFIX = `\0blur-placeholder:`;

/** @param {{ size?: number, blur?: number }} [options] */
export default function blurPlaceholder({ size = 16, blur = 1 } = {}) {
	return {
		name: `blur-placeholder`,
		enforce: `pre`,

		resolveId: {
			order: `pre`,
			async handler(id, importer) {
				if (!id.endsWith(QUERY)) return null;

				const resolved = await this.resolve(id.slice(0, -QUERY.length), importer, { skipSelf: true });

				return resolved ? PREFIX + resolved.id.split(`?`)[0] : null;
			},
		},

		// order: 'pre' so this runs before other plugins try to read the virtual ID from disk
		load: {
			order: `pre`,
			handler: async function (id) {
				if (!id.startsWith(PREFIX)) return null;

				const file = id.slice(PREFIX.length);
				this.addWatchFile(file);

				const { data, info } = await sharp(file)
					.resize(size, size, { fit: `inside` })
					.webp({ quality: 60 })
					.toBuffer({ resolveWithObject: true });

				// Blur in SVG so the browser doesn't show the tiny image as big pixels.
				// feFuncA keeps the edges opaque instead of fading out.
				const svg = [
					`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 ${info.width} ${info.height}' preserveAspectRatio='none'>`,
					`<filter id='b' color-interpolation-filters='sRGB'>`,
					`<feGaussianBlur stdDeviation='${blur}'/>`,
					`<feComponentTransfer><feFuncA type='discrete' tableValues='1 1'/></feComponentTransfer>`,
					`</filter>`,
					`<image width='100%' height='100%' preserveAspectRatio='none' filter='url(#b)' href='data:image/webp;base64,${data.toString(`base64`)}'/>`,
					`</svg>`,
				].join(``);

				return `export default ${JSON.stringify(`data:image/svg+xml,${encodeURIComponent(svg)}`)};`;
			},
		},
	};
}
