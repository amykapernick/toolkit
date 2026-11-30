/** @type {import('../packages/a11y/src/options.js').Options} */
export default {
	root: import.meta.dirname,
	port: 4397,
	command: `npx vite preview . --config preview.config.mjs --outDir dist --port 4397 --strictPort`,
};
