// Renders every editor view, so a mistake in one shows up without a browser
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { svelte } from '@sveltejs/vite-plugin-svelte';
import { components } from '@amykapernick/tokens';
import { createServer } from 'vite';
import { afterAll, beforeAll, expect, it } from 'vitest';
import { contentSamples } from '../src/editor/content.js';

let server;
let editor;
let render;
const load = (path) => server.ssrLoadModule(path);
const html = async (name, props = {}) => render((await load(`/src/editor/${name}.svelte`)).default, { props }).body;

beforeAll(async () => {
	server = await createServer({
		root: fileURLToPath(new URL(`..`, import.meta.url)),
		configFile: false,
		logLevel: `error`,
		server: { middlewareMode: true, hmr: false, ws: false },
		appType: `custom`,
		plugins: [svelte({ configFile: false })],
		ssr: { noExternal: [/@amykapernick/] },
	});
	({ render } = await load(`svelte/server`));
	({ editor } = await load(`/src/editor/state.svelte.js`));
	editor.content = await contentSamples();
	editor.picture = { src: `/a.jpg`, width: 4, height: 3, sources: [], placeholder: null };
});
afterAll(() => server.close());

it.each(Object.keys(components))(`%s`, async (part) => {
	const body = await html(`Components`, { part });
	expect(body).toContain(`<h2>${part}</h2>`);
	expect(body).toContain(`data-theme="dark"`);
	expect(body).not.toMatch(/undefined|NaN/);
});

it(`has a sample of every variant`, async () => {
	const missing = [];
	for (const [component, variants] of Object.entries(components)) for (const { name } of variants) {
		// Svelte leaves comments where there's nothing to show
		const body = await html(`Sample`, { component, variant: name, label: `Test` });
		if (!body.replace(/<!--.*?-->/g, ``).trim()) missing.push(`${component} ${name}`);
	}
	expect(missing).toEqual([]);
});

it(`has every component and its styles`, () => {
	const names = (folder, pattern) => readdirSync(new URL(`../../packages/${folder}`, import.meta.url)).flatMap((file) => pattern.exec(file)?.[1] ?? []);
	const styles = names(`styles/src/components`, /^(.+)\.css$/).filter((name) => name !== `index`);
	expect(styles.filter((name) => !components[name])).toEqual([]);
	const sample = readFileSync(new URL(`../src/editor/Sample.svelte`, import.meta.url), `utf8`);
	expect(names(`svelte/src`, /^(.+)\.svelte$/).filter((name) => !sample.includes(`<${name} `) && !sample.includes(`<${name}>`))).toEqual([]);
});

it(`has every sample in content.md, and nothing it doesn't use`, () => {
	const listed = components.content.map(({ name }) => name);
	expect(Object.keys(editor.content).filter((name) => !listed.includes(name))).toEqual([]);
});

it.each([[`Palette`, `used by`], [`Colours`, `page_bg`], [`Settings`, `What each colour does`]])(`%s`, async (view, text) => {
	const body = await html(view);
	expect(body).toContain(text);
	expect(body).not.toMatch(/undefined|NaN/);
});

it(`picker`, async () => {
	editor.picking = { token: `link`, name: `joey`, theme: `light` };
	const body = await html(`Picker`);
	expect(body).toContain(`link, joey light`);
	expect(body).toContain(`Apply to both themes`);
	editor.picking = null;
});

it(`edits, refuses bad values, and undoes`, () => {
	const before = editor.flavours;
	expect(editor.edit([`joey`, `overrides`, `light`, `link`], `navy/light`)).toBe(true);
	expect(editor.value([`joey`, `overrides`, `light`, `link`])).toBe(`navy/light`);
	expect(editor.edit([`joey`, `overrides`, `light`, `link`], `nope`)).toBe(false);
	expect(editor.problem).toMatch(/nope/);
	editor.undo();
	expect(editor.flavours).toBe(before);
});

it(`the whole editor`, async () => {
	const body = await html(`Editor`);
	for (const text of [`By component`, `Palette`, `All colours`, `Settings`, `Undo`, `Reload`, `Log`]) expect(body).toContain(text);
});
