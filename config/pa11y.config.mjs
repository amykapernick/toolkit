import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL(`..`, import.meta.url));
// A deployed preview, with Storybook in /storybook/
const preview = process.env.BASE_URL;
const url = preview ? new URL(`/storybook/`, preview).href : `http://localhost:4396/`;
const docs = preview ? new URL(`/`, preview).href : `http://localhost:4395/`;
const serve = (dir, port) => `npx vite preview ${dir} --config docs/config/preview.config.mjs --outDir ${dir === `docs` ? `dist` : `.`} --port ${port} --strictPort`;
// Every flavour's contrast is checked by test:browser, so this is the base in both themes
const looks = [`light`, `dark`].map((theme) => ({ flavour: `amyskapers`, theme }));

/** @type {import('@amykapernick/a11y').Pa11yConfig} */
export default {
	title: `Toolkit accessibility`,
	repository: `amykapernick/toolkit`,
	level: `AAA`,
	command: preview ? undefined : `${serve(`storybook-static`, 4396)} & ${serve(`docs`, 4395)}`,
	out: `${root}a11y-dashboard`,
	// Text on gradients, which the unit tests measure in every flavour. axe still lists them to check
	ignore: [`G17`, `G18`].map((code) => `WCAG2AAA.Principle1.Guideline1_4.1_4_6.${code}.BgImage`),
	storybooks: [
		{ name: `React`, url, looks },
		{ name: `Svelte`, url: `${url}svelte/`, looks },
	],
	examples: [{ name: `Astro`, url: docs, list: `/examples.json`, looks }],
};
