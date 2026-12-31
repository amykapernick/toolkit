import assert from 'node:assert/strict';
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const root = mkdtempSync(join(tmpdir(), `library-owners-`));
process.env.XDG_CONFIG_HOME = join(root, `config`);
process.env.XDG_CACHE_HOME = join(root, `cache`);
process.env.LIBRARY_FOLDER = join(root, `library`);
// A copy, so the tests never change the toolkit's flavours
process.env.TOOLKIT_FLAVOURS = join(root, `flavours.json`);
copyFileSync(fileURLToPath(new URL(`../../../../packages/tokens/src/flavours.json`, import.meta.url)), process.env.TOOLKIT_FLAVOURS);

const { addIcons, updateConfig } = await import(`../../src/lib/server/library.ts`);
const { addFontFiles } = await import(`../../src/lib/server/fonts.ts`);
const { fontUsage, newOwner, ownerPage, setFontRole, setIconRole } = await import(`../../src/lib/server/owners.ts`);
const { sync } = await import(`../../src/lib/server/sync.ts`);

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M1 1h22"/></svg>`;
addIcons(`line`, [{ name: `x`, svg }, { name: `burger`, svg }]);
const flavours = () => JSON.parse(readFileSync(String(process.env.TOOLKIT_FLAVOURS), `utf8`));

test(`a flavour's icon roles go in flavours.json, and flavours built on it inherit them`, () => {
	setIconRole(`flavour/amyskapers`, `close`, `line/x`);
	setIconRole(`flavour/blog`, `menu`, `line/burger`);
	assert.deepEqual(flavours().amyskapers.icons, { close: `line/x` });
	const blog = ownerPage(`flavour/blog`);
	assert.deepEqual(blog.roles.map(({ role, inherited }: { role: string; inherited: boolean }) => `${role}${inherited ? ` (inherited)` : ``}`), [`close (inherited)`, `menu`]);
	assert.equal(blog.everyIcon.length, 2);

	setIconRole(`flavour/blog`, `menu`, ``);
	assert.equal(flavours().blog.icons, undefined);
	assert.throws(() => setIconRole(`flavour/blog`, `Bad Role`, `line/x`), /lowercase/);
	assert.throws(() => setIconRole(`flavour/blog`, `close`, `line/nope`), /no icon/);
});

test(`a flavour's font keeps its fallbacks`, async () => {
	const files = fileURLToPath(new URL(`../../../../node_modules/@fontsource/quicksand/files/`, import.meta.url));
	await addFontFiles([readFileSync(join(files, `quicksand-latin-400-normal.woff2`))], `Quicksand`);
	setFontRole(`flavour/blog`, `code`, `quicksand`);
	assert.equal(flavours().blog.fonts.code, `Quicksand, ui-monospace, monospace`);
	assert.throws(() => setFontRole(`flavour/blog`, `body`, `quicksand`), /main, heading/);
	assert.deepEqual(fontUsage().quicksand[0], { ref: `flavour/blog`, name: `Blog`, role: `code` });
});

test(`a project syncs its icons by role and its fonts with CSS`, () => {
	const key = newOwner(`Shop Site`, `project`);
	assert.equal(key, `shop-site`);
	assert.throws(() => newOwner(`Shop site`, `brand`), /already/);
	const folder = join(root, `repo`, `assets`);
	mkdirSync(folder, { recursive: true });
	updateConfig(({ links }: { links: Record<string, string> }) => {
		links[`owner/${key}`] = folder;
	});
	setIconRole(`owner/${key}`, `close`, `line/x`);
	setFontRole(`owner/${key}`, `main`, `quicksand`);
	assert.ok(existsSync(join(folder, `icons/close.svg`)));
	assert.match(readFileSync(join(folder, `fonts/fonts.css`), `utf8`), /url\('\.\/quicksand\/400-normal\.woff2'\)/);
	assert.ok(existsSync(join(folder, `fonts/quicksand/400-normal.woff2`)));

	setIconRole(`owner/${key}`, `close`, ``);
	assert.ok(!existsSync(join(folder, `icons/close.svg`)));
	assert.deepEqual(sync(`owner/${key}`).written, []);
});
