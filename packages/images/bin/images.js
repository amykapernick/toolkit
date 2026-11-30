#!/usr/bin/env node
import { readdir, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { parseArgs } from 'node:util';
import { createImages } from '../src/index.js';

const { values, positionals: [from, out] } = parseArgs({
	allowPositionals: true,
	options: { base: { type: `string`, default: `/images` }, widths: { type: `string` }, formats: { type: `string` }, manifest: { type: `string` } },
});

if (!from || !out) {
	console.error(`Usage: toolkit-images <folder> <output> [--base /images] [--widths 320,640] [--formats avif,webp] [--manifest images.json]

The manifest lists each image's sizes by its path, for pictureHtml or <Picture>`);
	process.exit(1);
}

const make = createImages({
	out: resolve(out),
	base: values.base,
	...(values.widths && { widths: values.widths.split(`,`).map(Number) }),
	...(values.formats && { formats: values.formats.split(`,`) }),
});
const files = (await readdir(from, { recursive: true })).filter((file) => /\.(jpe?g|png|webp|avif|gif|tiff?|svg)$/i.test(file)).sort();
const images = {};
for (const file of files) {
	images[file.replaceAll(`\\`, `/`)] = await make(join(from, file));
	console.log(file);
}
if (values.manifest) await writeFile(values.manifest, `${JSON.stringify(images, null, `\t`)}\n`);
