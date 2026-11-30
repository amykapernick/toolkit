import { dirname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { pictureAttributes } from './picture.js';
import { createImages } from './process.js';

/**
 * For the `images` option of @amykapernick/markdown. Files go in public/_images unless `out` and
 * `base` say otherwise; add that folder to .gitignore.
 * @param {Partial<import('./process.js').defaults> & { root?: string, remote?: string[], sizes?: string }} [options]
 *   root is where addresses starting with / are, remote lists other sites' hosts to get images from
 */
export const markdownImages = ({ root = `public`, remote = [], sizes, ...options } = {}) => {
	const make = createImages({ out: join(root, `_images`), base: `/_images`, ...options });
	return async (src, { alt, fileURL }) => {
		let image;
		if (/^https?:/.test(src)) {
			const url = new URL(src);
			if (!remote.includes(url.hostname)) return null;
			const response = await fetch(url);
			if (!response.ok) throw new Error(`${src} gave ${response.status}`);
			image = await make(new Uint8Array(await response.arrayBuffer()), { name: url.pathname.split(`/`).at(-1).replace(/\.\w+$/, ``) });
		}
		else if (src.startsWith(`/`)) {
			const file = resolve(root, `.${src}`);
			if (!file.startsWith(resolve(root) + sep)) return null;
			image = await make(file);
		}
		else if (fileURL) image = await make(resolve(dirname(fileURLToPath(fileURL)), src));
		else return null;
		return pictureAttributes(image, { alt, sizes });
	};
};
