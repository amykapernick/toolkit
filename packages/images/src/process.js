import { createHash } from 'node:crypto';
import { mkdir, readFile, rename, stat, writeFile } from 'node:fs/promises';
import { availableParallelism } from 'node:os';
import { join, parse } from 'node:path';
import sharp from 'sharp';

/** Changes whenever the output would, so old files aren't reused */
const VERSION = 1;

export const defaults = {
	/** Where the files are written */
	out: `node_modules/.cache/images`,
	/** What each image became, so it isn't made again */
	cache: `node_modules/.cache/images`,
	/** What goes before the file name in URLs */
	base: `/images`,
	widths: [320, 640, 960, 1280, 1920, 2560],
	/** Best first. A jpeg or png is always added for browsers without them */
	formats: [`avif`, `webp`],
	quality: { avif: 50, webp: 75, jpeg: 78, png: 90 },
	blur: true,
};

const slug = (name) => name.toLowerCase().replace(/[^a-z0-9]+/g, `-`).replace(/^-|-$/g, ``) || `image`;

const exists = (file) => stat(file).then(() => true, () => false);

/** Written beside then moved, so another process never reads half a file */
const save = async (file, content) => {
	const temporary = `${file}.${process.pid}.${Math.random().toString(36).slice(2)}`;
	await writeFile(temporary, content);
	await rename(temporary, file);
};

/** A few at a time: encoding is heavy */
const createQueue = (limit) => {
	let running = 0;
	const waiting = [];
	return async (task) => {
		if (running >= limit) await new Promise((resolve) => { waiting.push(resolve); });
		running += 1;
		try {
			return await task();
		}
		finally {
			running -= 1;
			waiting.shift()?.();
		}
	};
};
const queue = createQueue(Math.max(1, Math.floor(availableParallelism() / 2)));

/** A tiny copy, blurred in SVG so it doesn't show as big pixels. feFuncA keeps the edges solid */
export const blurPlaceholder = async (input, { size = 16, blur = 1 } = {}) => {
	const { data, info } = await sharp(input).autoOrient().resize(size, size, { fit: `inside` }).webp({ quality: 60 }).toBuffer({ resolveWithObject: true });
	const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 ${info.width} ${info.height}' preserveAspectRatio='none'><filter id='b' color-interpolation-filters='sRGB'><feGaussianBlur stdDeviation='${blur}'/><feComponentTransfer><feFuncA type='discrete' tableValues='1 1'/></feComponentTransfer></filter><image width='100%' height='100%' preserveAspectRatio='none' filter='url(#b)' href='data:image/webp;base64,${data.toString(`base64`)}'/></svg>`;
	return `data:image/svg+xml,${encodeURIComponent(svg).replace(/[()']/g, (c) => `%${c.charCodeAt(0).toString(16)}`)}`;
};

/** Never bigger than the original, which is included when it's between sizes */
const widthsFor = (widths, full) => {
	const smaller = [...new Set(widths)].filter((width) => width < full).sort((a, b) => a - b);
	return full <= Math.max(...widths) ? [...smaller, full] : smaller;
};

const makeImage = async (input, name, settings) => {
	const content = typeof input === `string` ? await readFile(input) : Buffer.from(input);
	const { out, cache, base, widths, formats, quality, blur } = settings;
	const hash = createHash(`sha256`).update(content).update(JSON.stringify([VERSION, widths, formats, quality, blur])).digest(`hex`).slice(0, 12);
	const id = `${slug(name)}-${hash}`;
	const manifest = join(cache, `${id}.json`);
	const url = (file) => `${base.replace(/\/$/, ``)}/${file}`;
	const withUrls = (image) => ({
		...image,
		src: url(image.file),
		sources: image.sources.map((source) => ({ ...source, images: source.images.map((item) => ({ ...item, src: url(item.file) })) })),
	});

	await mkdir(out, { recursive: true });
	await mkdir(cache, { recursive: true });
	if (await exists(manifest)) {
		const image = JSON.parse(await readFile(manifest, `utf8`));
		const files = [image.file, ...image.sources.flatMap((source) => source.images.map(({ file }) => file))];
		if ((await Promise.all(files.map((file) => exists(join(out, file))))).every(Boolean)) return withUrls(image);
	}

	const meta = await sharp(content).metadata();
	const { width, height } = meta.autoOrient ?? meta;

	// Already scales, so it's only copied
	if (meta.format === `svg`) {
		const file = `${id}.svg`;
		await save(join(out, file), content);
		const image = { file, width, height, sources: [], placeholder: null };
		await save(manifest, JSON.stringify(image));
		return withUrls(image);
	}

	const animated = (meta.pages ?? 1) > 1;
	// A fully solid alpha channel doesn't count
	const transparent = meta.hasAlpha && !(await sharp(content).stats()).isOpaque;
	const fallback = animated ? `gif` : transparent ? `png` : `jpeg`;
	// avif can't be animated here
	const all = [...new Set([...(animated ? formats.filter((format) => format === `webp`) : formats), fallback])];
	const sizes = widthsFor(widths, width);

	const encode = async (format, target) => {
		const extension = format === `jpeg` ? `jpg` : format;
		const file = `${id}-${target}.${extension}`;
		// Metadata, like where a photo was taken, is left out
		const { data } = await queue(() => sharp(content, { animated })
			.autoOrient()
			.resize({ width: target })
			.toFormat(format, { quality: quality[format], ...(format === `jpeg` && { mozjpeg: true }), ...(format === `png` && { palette: true }) })
			.toBuffer({ resolveWithObject: true }));
		await save(join(out, file), data);
		return { file, width: target };
	};

	const sources = await Promise.all(all.map(async (format) => ({ type: `image/${format}`, images: await Promise.all(sizes.map((target) => encode(format, target))) })));
	const largest = sources.at(-1).images.at(-1);
	const image = {
		file: largest.file,
		width: largest.width,
		height: Math.round(height * largest.width / width),
		sources,
		// Would show through a see-through image
		placeholder: blur && !transparent && !animated ? await blurPlaceholder(content) : null,
	};
	await save(manifest, JSON.stringify(image));
	return withUrls(image);
};

/**
 * Makes the sizes and file types of images, remembering what it's already made.
 * @param {Partial<typeof defaults>} [options]
 * @returns {(input: string | Uint8Array, options?: Partial<typeof defaults> & { name?: string }) => Promise<import('./picture.js').Image>}
 */
export const createImages = (options = {}) => {
	const running = new Map();
	return (input, { name, ...own } = {}) => {
		const settings = { ...defaults, ...options, ...own, quality: { ...defaults.quality, ...options.quality, ...own.quality } };
		const label = name ?? (typeof input === `string` ? parse(input).name : `image`);
		if (typeof input !== `string`) return makeImage(input, label, settings);
		// The same image asked for twice at once is only made once
		const key = JSON.stringify([input, label, settings]);
		if (!running.has(key)) running.set(key, makeImage(input, label, settings).finally(() => running.delete(key)));
		return running.get(key);
	};
};
