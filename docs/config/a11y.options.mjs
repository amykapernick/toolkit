import { fileURLToPath } from 'node:url';

/** @type {import('@amykapernick/a11y').Options} */
export default {
	root: fileURLToPath(new URL(`..`, import.meta.url)),
	port: 4397,
	level: `AAA`,
	command: `npx vite preview . --config config/preview.config.mjs --outDir dist --port 4397 --strictPort`,
};
