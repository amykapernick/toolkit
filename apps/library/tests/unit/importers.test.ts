import assert from 'node:assert/strict';
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const root = mkdtempSync(join(tmpdir(), `library-import-`));
process.env.XDG_CONFIG_HOME = join(root, `config`);
process.env.XDG_CACHE_HOME = join(root, `cache`);
process.env.LIBRARY_FOLDER = join(root, `library`);
const { addFonts, importNucleo } = await import(`../../src/lib/server/importers.ts`);
const { readLibrary } = await import(`../../src/lib/server/library.ts`);

test(`the same font in two folders is one family, not two`, async () => {
	const files = fileURLToPath(new URL(`../../../../node_modules/@fontsource/quicksand/files/`, import.meta.url));
	const copies = [join(root, `a`), join(root, `b`)];
	for (const folder of copies) {
		mkdirSync(folder, { recursive: true });
		for (const weight of [400, 700]) copyFileSync(join(files, `quicksand-latin-${weight}-normal.woff2`), join(folder, `Quicksand-${weight}.woff2`));
	}
	const { families } = await addFonts(copies.flatMap((folder) => readdirSync(folder).map((name) => join(folder, name))), () => null);
	assert.deepEqual(families, [`quicksand`]);
	assert.deepEqual(readdirSync(join(root, `library/fonts/quicksand`)).sort(), [`400-normal.ttf`, `400-normal.woff2`, `700-normal.ttf`, `700-normal.woff2`]);
});

test(`Nucleo sets keep their groups, styles and tags, and projects become collections`, () => {
	const nucleo = join(root, `Nucleo`);
	mkdirSync(join(nucleo, `sets/1`), { recursive: true });
	mkdirSync(join(nucleo, `nc-projects/abc`), { recursive: true });
	const db = new DatabaseSync(join(nucleo, `data.sqlite3`));
	db.exec(`create table groups (id integer, title text, group_id integer);
		create table sets (id integer, title text, group_id integer);
		create table projects (id integer, title text, path text);
		create table icons (id integer, name text, filename text, set_id integer, project_id integer, tags text, nucleo_tags text, klass text, grid integer);
		insert into groups values (1, 'Nucleo', null);
		insert into sets values (1, 'Maps/Location', 1);
		insert into projects values (1, 'House App', 'D:\\Nucleo\\nc-projects\\abc');
		insert into icons values (10, 'pin', null, 1, null, 'map,place', 'location', 'glyph', 24), (11, 'pin', null, 1, null, '', '', 'outline', 24), (12, 'home', null, null, 1, '', '', 'glyph', 24);`);
	db.close();
	const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M1 1h22"/></svg>`;
	for (const id of [10, 11]) writeFileSync(join(nucleo, `sets/1/${id}.svg`), svg);
	writeFileSync(join(nucleo, `nc-projects/abc/12.svg`), svg);

	assert.deepEqual(importNucleo(nucleo), { icons: 3, collections: [`house-app`] });
	assert.ok(existsSync(join(root, `library/icons/nucleo/maps-location/glyph-24/pin.svg`)));
	assert.ok(existsSync(join(root, `library/icons/nucleo/maps-location/outline-24/pin.svg`)));
	const { tags, collections } = readLibrary();
	assert.deepEqual(tags[`nucleo/maps-location/glyph-24/pin`], [`map`, `place`, `location`]);
	assert.deepEqual(collections[`house-app`].icons, [`nucleo/home`]);
});
