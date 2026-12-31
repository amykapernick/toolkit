import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const root = mkdtempSync(join(tmpdir(), `library-fonts-`));
process.env.XDG_CONFIG_HOME = join(root, `config`);
process.env.XDG_CACHE_HOME = join(root, `cache`);
process.env.LIBRARY_FOLDER = join(root, `library`);
const { addFontFiles, familyOf, fontCss, fontPath, listFonts, toDesktop } = await import(`../../src/lib/server/fonts.ts`);

// Fontsource's packages are installed for the toolkit's flavours, so the tests have real fonts
const files = fileURLToPath(new URL(`../../../../node_modules/@fontsource/quicksand/files/`, import.meta.url));
const font = (name: string) => readFileSync(join(files, `quicksand-latin-${name}`));

test(`WOFF and WOFF2 become fonts a computer can install`, async () => {
	for (const name of [`400-normal.woff`, `700-normal.woff2`]) {
		const desktop = await toDesktop(font(name));
		assert.equal(desktop.readUInt32BE(0), 0x00010000);
		// These are cut from a variable font and say they're Quicksand Light, so the weight comes off
		assert.equal(familyOf(desktop), `Quicksand`);
	}
	await assert.rejects(toDesktop(Buffer.from(`not a font at all`)), /isn't a TTF/);
});

test(`adding files names them by weight and makes both formats`, async () => {
	assert.deepEqual(await addFontFiles([font(`400-normal.woff`), font(`700-normal.woff2`)], `Quicksand`), { id: `quicksand`, family: `Quicksand` });
	const [added] = listFonts();
	assert.equal(added.family, `Quicksand`);
	assert.deepEqual(added.variants.map(({ weight, formats }: { weight: string; formats: string[] }) => `${weight} ${formats.sort().join(`+`)}`), [`400 ttf+woff2`, `700 ttf+woff2`]);
	assert.ok(existsSync(join(root, `library/fonts/quicksand/700-normal.ttf`)));
});

test(`only the library's own font files can be read`, () => {
	assert.ok(fontPath(`quicksand`, `400-normal.woff2`));
	assert.equal(fontPath(`quicksand`, `../../library.json`), null);
	assert.equal(fontPath(`../quicksand`, `400-normal.woff2`), null);
});

test(`CSS has a rule for each WOFF2, and family names can't break out of it`, () => {
	const css = fontCss(`quicksand`, `Quick'sand</style>`, `/fonts/quicksand`);
	assert.equal(css.match(/@font-face/g)?.length, 2);
	assert.match(css, /font-family: 'Quicksandstyle';/);
	assert.match(css, /url\('\/fonts\/quicksand\/700-normal.woff2'\)/);
});
