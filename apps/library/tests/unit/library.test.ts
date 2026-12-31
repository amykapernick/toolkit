import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';

const root = mkdtempSync(join(tmpdir(), `icons-test-`));
process.env.XDG_CONFIG_HOME = join(root, `config`);
process.env.XDG_CACHE_HOME = join(root, `cache`);
process.env.LIBRARY_FOLDER = join(root, `library`);
const { addIcons, readConfig, search, updateConfig, updateLibrary } = await import(`../../src/lib/server/library.ts`);
const { syncCollection } = await import(`../../src/lib/server/sync.ts`);

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" onload="alert(1)"><script>alert(1)</script><path d="M1 1h22"/></svg>`;
const repo = join(root, `repo`, `icons`);

test(`importing cleans icons and keeps folders`, () => {
	assert.deepEqual(addIcons(`My Set`, [{ name: `Arrow Left.svg`, svg }, { name: `nav/home.svg`, svg }, { name: `../escape.svg`, svg }]), [`my-set/arrow-left`, `my-set/nav/home`, `my-set/escape`]);
	const saved = readFileSync(join(root, `library/icons/my-set/arrow-left.svg`), `utf8`);
	assert.doesNotMatch(saved, /script|onload/);
	assert.ok(!existsSync(join(root, `library/icons/escape.svg`)));
});

test(`search matches names, sets and tags`, () => {
	updateLibrary((library) => {
		library.tags[`my-set/nav/home`] = [`house`];
	});
	assert.deepEqual(search({ q: `house` }), [`my-set/nav/home`]);
	assert.deepEqual(search({ q: `arrow left` }), [`my-set/arrow-left`]);
	assert.equal(search({ set: `my-set` }).length, 3);
});

test(`syncing writes the collection and only removes its own files`, () => {
	updateLibrary((library) => {
		library.collections.site = { name: `Site`, icons: [`my-set/arrow-left`, `my-set/nav/home`], style: { colour: `currentColor` }, format: `files` };
	});
	updateConfig((config) => {
		config.links.site = repo;
	});
	assert.equal(readConfig().links.site, repo);
	const first = syncCollection(`site`);
	assert.deepEqual(first.written.sort(), [`arrow-left.svg`, `home.svg`]);
	assert.match(readFileSync(join(repo, `home.svg`), `utf8`), /fill="currentColor"/);

	writeFileSync(join(repo, `mine.svg`), `<svg/>`);
	updateLibrary((library) => {
		library.collections.site.icons = [`my-set/nav/home`];
	});
	const second = syncCollection(`site`);
	assert.deepEqual(second.removed, [`arrow-left.svg`]);
	assert.deepEqual(second.written, []);
	assert.ok(existsSync(join(repo, `mine.svg`)));
});

test(`a sprite collection writes one file`, () => {
	updateLibrary((library) => {
		library.collections.site.format = `sprite`;
	});
	const result = syncCollection(`site`);
	assert.deepEqual(result.written, [`sprite.svg`]);
	assert.deepEqual(result.removed, [`home.svg`]);
	assert.match(readFileSync(join(repo, `sprite.svg`), `utf8`), /<symbol id="home"/);
});

test(`cleaning makes one-colour icons currentColor and keeps full colour icons' colours`, async () => {
	const { cleanSvg } = await import(`../../src/lib/server/library.ts`);
	const one = cleanSvg(`<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><style>.a{fill:#111}</style><path class="a" d="M1 1h22v22z"/><path class="a" d="M2 2h20v20z"/></svg>`, `set/one`);
	assert.doesNotMatch(one, /#111|class=|<style|width=/);
	assert.match(one, /currentColor/);
	const plain = cleanSvg(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M1 1h22v22z"/></svg>`, `set/plain`);
	assert.match(plain, /^<svg[^>]*fill="currentColor"/);
	const outline = cleanSvg(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#000"><path d="M1 1h22"/></svg>`, `set/outline`);
	assert.match(outline, /fill="none"/);
	assert.match(outline, /stroke="currentColor"/);
	const colour = cleanSvg(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path fill="#fec738" d="M1 1h22v22z"/><path fill="#bfc0c0" d="M2 2h4v4z"/></svg>`, `set/colour`);
	assert.match(colour, /#fec738/);
	assert.doesNotMatch(colour, /currentColor/);
});
