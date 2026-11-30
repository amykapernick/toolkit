import { fileURLToPath } from 'node:url';

/** @type {import('@amykapernick/a11y').Options} */
export default {
	root: fileURLToPath(new URL(`..`, import.meta.url)),
	port: 4321,
	level: `{{level}}`,
	command: `npm run dev -- --port 4321`,
	// Pages that share a template can be sampled: samples: [{ pattern: `^/blog/[^/]+/?$` }]
};
