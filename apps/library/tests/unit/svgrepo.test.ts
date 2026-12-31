import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, readdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';

const root = mkdtempSync(join(tmpdir(), `library-svgrepo-`));
process.env.XDG_CONFIG_HOME = join(root, `config`);
process.env.XDG_CACHE_HOME = join(root, `cache`);
process.env.LIBRARY_FOLDER = join(root, `library`);
const { importCollection } = await import(`../../src/lib/server/svgrepo.ts`);
const { readLibrary, rescan } = await import(`../../src/lib/server/library.ts`);

const svg = `<svg viewBox="0 0 24 24"><path d="M0 0h24v24z"/></svg>`;

test(`an SVG Repo import that stops keeps what it has, and carries on without downloading it again`, async (t) => {
	// Downloaded by hand, in a set inside another
	mkdirSync(join(root, `library/icons/packs/dogs`), { recursive: true });
	writeFileSync(join(root, `library/icons/packs/dogs/dogs-dog-101.svg`), svg);
	await rescan();
	let blocked = true;
	const asked: string[] = [];
	t.mock.method(globalThis, `fetch`, async (url: string) => {
		const path = new URL(url).pathname;
		asked.push(path);
		if (path === `/collection/dogs/`) return new Response(`<h1>Dogs</h1><a href="/svg/101/dog"></a><a href="/svg/102/dog"></a><a href="/collection/dogs/2">2</a>`);
		if (path === `/collection/dogs/2/`) return new Response(`<a href="/svg/103/cat"></a><a href="/svg/104/gone"></a>`);
		if (path.includes(`gone`)) return new Response(``, { status: 404 });
		if (path.startsWith(`/svg/`)) return new Response(`<a rel="license" href="https://example.com/mit">MIT</a>`);
		return blocked && path.includes(`cat`) ? new Response(``, { status: 429 }) : new Response(svg);
	});
	const url = `https://www.svgrepo.com/collection/dogs/`;
	const set = join(root, `library/icons/dogs`);

	await assert.rejects(importCollection(url), /429/);
	assert.deepEqual(readdirSync(set), [`dog-102.svg`]);
	assert.equal(readLibrary().sources.dogs.licence, `MIT`);

	blocked = false;
	const { added, total, failed } = await importCollection(url);
	assert.deepEqual([added, total, failed], [1, 4, [`gone-104`]]);
	assert.deepEqual(readdirSync(set).sort(), [`cat.svg`, `dog-102.svg`]);
	assert.deepEqual(asked.filter((path) => path.startsWith(`/download/`)), [`/download/102/dog.svg`, `/download/103/cat.svg`, `/download/103/cat.svg`, `/download/104/gone.svg`]);
});
