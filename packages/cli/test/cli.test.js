import { mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, expect, it } from 'vitest';
import { flavours } from '@amykapernick/tokens';
import { addSnippet, createProject, diffSnippet, flavourNames, listTemplates } from '../src/commands.js';

let dir;
beforeEach(() => { dir = mkdtempSync(join(tmpdir(), `toolkit-`)); });
afterEach(() => rmSync(dir, { recursive: true }));

it(`knows every flavour`, () => expect(flavourNames).toEqual(Object.keys(flavours)));

it.each(listTemplates())(`creates %s with no placeholders left`, (template) => {
	const target = createProject(template, join(dir, `My Site`), { flavour: `family` });
	const files = readdirSync(target, { recursive: true, withFileTypes: true }).filter((entry) => entry.isFile());
	for (const file of files) {
		expect(readFileSync(join(file.parentPath, file.name), `utf8`)).not.toMatch(/\{\{(name|flavour)\}\}/);
		expect(file.name).not.toMatch(/\.tmpl$/);
	}
	expect(JSON.parse(readFileSync(join(target, `package.json`), `utf8`)).name).toBe(`my-site`);
	expect(readFileSync(join(target, `.gitignore`), `utf8`)).toContain(`.env`);
});

it(`won't write into a folder that has files, or use unknown names`, () => {
	writeFileSync(join(dir, `a.txt`), `mine`);
	expect(() => createProject(`astro-site`, dir)).toThrow(/isn't empty/);
	expect(() => createProject(`nope`, join(dir, `x`))).toThrow(/Unknown template/);
	expect(() => createProject(`base`, join(dir, `x`))).toThrow(/Unknown template/);
	expect(() => createProject(`astro-site`, join(dir, `x`), { flavour: `nope` })).toThrow(/Unknown flavour/);
});

it(`copies a snippet once, unless forced`, () => {
	const file = addSnippet(`new-secret.ts`, dir);
	expect(diffSnippet(`new-secret.ts`, file)).toBe(0);
	expect(() => addSnippet(`new-secret.ts`, dir)).toThrow(/already exists/);
	expect(() => addSnippet(`new-secret.ts`, dir, { force: true })).not.toThrow();
	expect(() => addSnippet(`../package.json`, dir)).toThrow(/Unknown snippet/);
});
