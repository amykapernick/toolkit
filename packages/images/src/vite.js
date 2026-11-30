import { resolve } from 'node:path';
import { blurPlaceholder, createImages, defaults } from './process.js';

const PREFIX = `\0toolkit-image:`;

/**
 * `import photo from './photo.jpg?picture'` gives an image for <Picture>, and `?blur` only its placeholder.
 * Widths can be chosen for one image: `?picture&widths=200;400`
 * @param {Partial<typeof defaults>} [options]
 */
export default function images(options = {}) {
	const settings = { ...defaults, ...options };
	let out;
	let make;
	return {
		name: `toolkit-images`,
		enforce: `pre`,
		configResolved({ root }) {
			out = resolve(root, settings.out);
			make = createImages({ ...settings, out, cache: resolve(root, settings.cache) });
		},
		resolveId: {
			order: `pre`,
			async handler(id, importer) {
				const [path, query = ``] = id.split(`?`);
				const params = new URLSearchParams(query);
				if (!params.has(`picture`) && !params.has(`blur`)) return null;
				const found = await this.resolve(path, importer, { skipSelf: true });
				// Doesn't end in an image's extension, or other plugins would try to read it
				return found && `${PREFIX}${found.id.split(`?`)[0]}?${query}&toolkit`;
			},
		},
		load: {
			order: `pre`,
			async handler(id) {
				if (!id.startsWith(PREFIX)) return null;
				const [file, query] = id.slice(PREFIX.length).split(`?`);
				const params = new URLSearchParams(query);
				this.addWatchFile(file);
				if (params.has(`blur`)) return `export default ${JSON.stringify(await blurPlaceholder(file))};`;

				const widths = params.get(`widths`)?.split(`;`).map(Number);
				const image = await make(file, widths && { widths });
				// Importing the files leaves their URLs, hashes and dev serving to Vite
				const imports = [];
				const url = (name) => {
					imports.push(`import i${imports.length} from ${JSON.stringify(`${resolve(out, name)}?url&no-inline`)};`);
					return `i${imports.length - 1}`;
				};
				const sources = image.sources.map(({ type, images: list }) => `{type:${JSON.stringify(type)},images:[${list.map((item) => `{src:${url(item.file)},width:${item.width}}`).join(`,`)}]}`);
				// The last source's biggest image, already imported
				const src = sources.length ? `i${imports.length - 1}` : url(image.file);
				return `${imports.join(`\n`)}\nexport default {src:${src},width:${image.width},height:${image.height},sources:[${sources.join(`,`)}],placeholder:${JSON.stringify(image.placeholder)}};`;
			},
		},
	};
}
