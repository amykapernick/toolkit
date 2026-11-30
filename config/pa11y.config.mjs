import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL(`..`, import.meta.url));
const url = `http://localhost:4396/`;
// Every flavour's contrast is checked by test:browser, so this is the base in both themes
const looks = [`light`, `dark`].map((theme) => ({ flavour: `amyskapers`, theme }));

/** @type {import('@amykapernick/a11y').Pa11yConfig} */
export default {
	title: `Toolkit accessibility`,
	repository: `amykapernick/toolkit`,
	level: `AAA`,
	command: `npx vite preview storybook-static --config docs/config/preview.config.mjs --outDir . --port 4396 --strictPort`,
	out: `${root}a11y-dashboard`,
	storybooks: [
		{ name: `React`, url, looks },
		{ name: `Svelte`, url: `${url}svelte/`, looks },
	],
};
