// Renders every editor view, so a mistake in one shows up without a browser
import { fileURLToPath } from 'node:url';
import { svelte } from '@sveltejs/vite-plugin-svelte';
import { createServer } from 'vite';
import { afterAll, beforeAll, expect, it } from 'vitest';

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
});
afterAll(() => server.close());

it.each([`basics`, `button`, `card`, `field`, `modal`, `notice`, `pill`, `tabs`, `segmented`, `table`])(`%s`, async (part) => {
	const body = await html(`Components`, { part });
	expect(body).toContain(`<h2>${part}</h2>`);
	expect(body).toContain(`data-theme="dark"`);
	expect(body).not.toMatch(/undefined|NaN/);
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
