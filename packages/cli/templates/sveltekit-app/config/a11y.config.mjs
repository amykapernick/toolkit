import { fileURLToPath } from 'node:url';

/** @type {import('@amykapernick/a11y').Options} */
export default {
	root: fileURLToPath(new URL(`..`, import.meta.url)),
	port: 5173,
	level: `{{level}}`,
	command: `npm run dev -- --port 5173`,
	// Pages that share a template can be sampled: samples: [{ pattern: `^/blog/[^/]+/?$` }]
};
