import { mkdtemp, readdir, rm, stat, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import sharp from 'sharp';
import { render } from 'svelte/server';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { build } from 'vite';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { Picture as ReactPicture } from '../components/Picture.react.js';
import { createImages, markdownImages, pictureAttributes, pictureHtml } from '../src/index.js';
import images from '../src/vite.js';

let dir;
let make;
const solid = (width, height, extra) => sharp({ create: { width, height, channels: 3, background: `#005f73`, ...extra } });

beforeAll(async () => {
	dir = await mkdtemp(join(tmpdir(), `images-`));
	make = createImages({ out: join(dir, `out`), cache: join(dir, `cache`), base: `/img/`, widths: [100, 200, 400] });
	await solid(300, 150).withExif({ IFD3: { GPSLatitudeRef: `S` } }).jpeg().toFile(join(dir, `My Photo.jpg`));
	await solid(50, 50, { channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0.5 } }).png().toFile(join(dir, `logo.png`));
});
afterAll(() => rm(dir, { recursive: true }));

describe(`createImages`, () => {
	it(`makes each type and size, never bigger than the original`, async () => {
		const image = await make(join(dir, `My Photo.jpg`));
		expect(image).toMatchObject({ width: 300, height: 150 });
		expect(image.sources.map(({ type }) => type)).toEqual([`image/avif`, `image/webp`, `image/jpeg`]);
		expect(image.sources[0].images.map(({ width }) => width)).toEqual([100, 200, 300]);
		expect(image.src).toMatch(/^\/img\/my-photo-[0-9a-f]{12}-300\.jpg$/);
		expect(image.placeholder).toMatch(/^data:image\/svg\+xml,/);
		expect((await sharp(join(dir, `out`, image.sources[1].images[0].file)).metadata()).width).toBe(100);
	});

	it(`leaves out where a photo was taken`, async () => {
		const image = await make(join(dir, `My Photo.jpg`));
		expect((await sharp(join(dir, `My Photo.jpg`)).metadata()).exif).toBeDefined();
		expect((await sharp(join(dir, `out`, image.file)).metadata()).exif).toBeUndefined();
	});

	it(`keeps transparency, without a placeholder showing through`, async () => {
		const image = await make(join(dir, `logo.png`));
		expect(image.sources.at(-1)).toMatchObject({ type: `image/png`, images: [{ width: 50 }] });
		expect(image.placeholder).toBeNull();
	});

	it(`turns sideways photos the right way up`, async () => {
		const sideways = await solid(200, 100).withMetadata({ orientation: 6 }).jpeg().toBuffer();
		expect(await make(sideways, { name: `sideways` })).toMatchObject({ width: 100, height: 200 });
	});

	it(`only copies SVGs, which already scale`, async () => {
		const image = await make(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="40" height="20"/>`), { name: `icon` });
		expect(image).toMatchObject({ width: 40, height: 20, sources: [] });
		expect(pictureHtml(image, { alt: `Icon` })).toContain(`<picture><img src="/img/icon-`);
	});

	it(`doesn't make the same image twice`, async () => {
		const first = await make(join(dir, `My Photo.jpg`));
		const { mtimeMs } = await stat(join(dir, `out`, first.file));
		expect(await make(join(dir, `My Photo.jpg`))).toEqual(first);
		expect((await stat(join(dir, `out`, first.file))).mtimeMs).toBe(mtimeMs);
	});
});

describe(`picture`, () => {
	it(`is lazy with a placeholder, unless it's the main image`, async () => {
		const image = await make(join(dir, `My Photo.jpg`));
		const lazy = pictureAttributes(image, { alt: `` });
		expect(lazy.img).toMatchObject({ loading: `lazy`, sizes: `auto, 100vw`, alt: ``, width: 300, height: 150 });
		expect(lazy.img.style).toContain(`background:url(`);
		expect(lazy.sources.map(({ type }) => type)).toEqual([`image/avif`, `image/webp`]);
		expect(pictureAttributes(image, { alt: ``, priority: true, sizes: `50vw` }).img).toMatchObject({ loading: `eager`, fetchpriority: `high`, sizes: `50vw` });
	});

	it(`puts other images first, for different screens`, async () => {
		const [wide, square] = await Promise.all([make(join(dir, `My Photo.jpg`)), make(join(dir, `logo.png`))]);
		const { sources } = pictureAttributes(wide, { alt: ``, sources: [{ media: `(width < 30rem)`, image: square }] });
		expect(sources.map(({ media, type }) => [media, type])).toEqual([
			[`(width < 30rem)`, `image/avif`], [`(width < 30rem)`, `image/webp`], [`(width < 30rem)`, `image/png`],
			[undefined, `image/avif`], [undefined, `image/webp`],
		]);
	});

	it(`needs alt text`, async () => {
		const image = await make(join(dir, `logo.png`));
		expect(() => pictureHtml(image, {})).toThrow(`needs alt text`);
		expect(pictureHtml(image, { alt: `"<A>"` })).toContain(`alt="&quot;&lt;A>&quot;"`);
	});

	it(`is the same in each framework`, async () => {
		const image = await make(join(dir, `My Photo.jpg`));
		const { default: SveltePicture } = await import(`../components/Picture.svelte`);
		const react = renderToStaticMarkup(createElement(ReactPicture, { image, alt: `Teal`, className: `a` }));
		const svelte = render(SveltePicture, { props: { image, alt: `Teal`, class: `a` } }).body;
		for (const html of [react, svelte]) {
			expect(html).toMatch(/<img[^>]*srcset=/i);
			expect(html).toMatch(/<img[^>]*loading="lazy"/);
			expect(html).toMatch(/<img[^>]*class="a"/);
			expect(html).toMatch(/<img[^>]*style="background:\s*url/);
			expect(html.match(/<source /g)).toHaveLength(2);
		}
	});
});

it(`finds markdown's images, and only listed sites'`, async () => {
	const find = markdownImages({ out: join(dir, `public/images`), cache: join(dir, `cache2`), root: dir });
	const fileURL = new URL(`post.md`, `file://${dir}/`);
	expect((await find(`./My Photo.jpg`, { alt: ``, fileURL })).img.src).toMatch(/^\/_images\/my-photo-/);
	expect((await find(`/My Photo.jpg`, { alt: `` })).img.src).toMatch(/^\/_images\/my-photo-/);
	expect(await find(`https://example.com/a.jpg`, { alt: `` })).toBeNull();
	expect(await find(`/../secret.jpg`, { alt: `` })).toBeNull();
});

it(`imports through Vite, with its files`, async () => {
	await writeFile(join(dir, `entry.js`), `export { default as photo } from './My Photo.jpg?picture&widths=100;200'; export { default as blur } from './My Photo.jpg?blur';`);
	await build({
		root: dir,
		configFile: false,
		logLevel: `silent`,
		plugins: [images()],
		build: { lib: { entry: join(dir, `entry.js`), formats: [`es`], fileName: () => `entry.mjs` }, outDir: join(dir, `dist`) },
	});
	const { photo, blur } = await import(join(dir, `dist/entry.mjs`));
	expect(photo.sources.map(({ type, images: list }) => [type, list.map(({ width }) => width)])).toEqual([
		[`image/avif`, [100, 200]], [`image/webp`, [100, 200]], [`image/jpeg`, [100, 200]],
	]);
	expect(blur).toBe(photo.placeholder);
	const built = await readdir(join(dir, `dist`), { recursive: true });
	for (const { images: list } of photo.sources) for (const { src } of list) expect(built).toContain(src.slice(1));
});
