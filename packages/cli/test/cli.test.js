import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { flavours } from '@amykapernick/tokens';
import { addSnippet, createProject, diffSnippet, flavourNames, listTemplates, updateProject } from '../src/commands.js';
import { parseJsonc, setUpVscode } from '../src/vscode.js';

let dir;
beforeEach(() => { dir = mkdtempSync(join(tmpdir(), `toolkit-`)); });
afterEach(() => rmSync(dir, { recursive: true }));

it(`knows every flavour`, () => expect(flavourNames).toEqual(Object.keys(flavours)));

it.each(listTemplates())(`creates %s with no placeholders left`, (template) => {
	const target = createProject(template, join(dir, `My Site`), { flavour: `family` });
	const files = readdirSync(target, { recursive: true, withFileTypes: true }).filter((entry) => entry.isFile());
	for (const file of files) {
		expect(readFileSync(join(file.parentPath, file.name), `utf8`)).not.toMatch(/\{\{(name|flavour|level|toolkit)\}\}/);
		expect(file.name).not.toMatch(/\.tmpl$/);
	}
	expect(JSON.parse(readFileSync(join(target, `package.json`), `utf8`)).name).toBe(`my-site`);
	expect(readFileSync(join(target, `.gitignore`), `utf8`)).toContain(`.env`);
	expect(readFileSync(join(target, `CLAUDE.md`), `utf8`)).toBe(`@AGENTS.md\n`);
	const { tasks } = JSON.parse(readFileSync(join(target, `.vscode/tasks.json`), `utf8`));
	expect(tasks.map(({ script }) => script)).toEqual(Object.keys(JSON.parse(readFileSync(join(target, `package.json`), `utf8`)).scripts));
	expect(tasks.filter(({ runOptions }) => runOptions).map(({ label }) => label)).toHaveLength(1);
});

it(`won't write into a folder that has files, or use unknown names`, () => {
	writeFileSync(join(dir, `a.txt`), `mine`);
	expect(() => createProject(`astro-site`, dir)).toThrow(/isn't empty/);
	expect(() => createProject(`nope`, join(dir, `x`))).toThrow(/Unknown template/);
	expect(() => createProject(`base`, join(dir, `x`))).toThrow(/Unknown template/);
	expect(() => createProject(`astro-site`, join(dir, `x`), { flavour: `nope` })).toThrow(/Unknown flavour/);
	expect(() => createProject(`astro-site`, join(dir, `x`), { level: `A` })).toThrow(/Unknown level/);
});

it(`copies a snippet once, unless forced`, () => {
	const file = addSnippet(`new-secret.ts`, dir);
	expect(diffSnippet(`new-secret.ts`, file)).toBe(0);
	expect(() => addSnippet(`new-secret.ts`, dir)).toThrow(/already exists/);
	expect(() => addSnippet(`new-secret.ts`, dir, { force: true })).not.toThrow();
	expect(() => addSnippet(`../package.json`, dir)).toThrow(/Unknown snippet/);
});

it(`moves every toolkit package to one release`, () => {
	const target = createProject(`sveltekit-app`, join(dir, `site`));
	const read = () => readFileSync(join(target, `package.json`), `utf8`);
	const { version } = JSON.parse(readFileSync(new URL(`../package.json`, import.meta.url), `utf8`));
	expect(read()).toContain(`"@amykapernick/svelte": "https://github.com/amykapernick/toolkit/releases/download/v${version}/svelte.tgz"`);
	expect(updateProject(target, `9.0.0`)).toContain(`@amykapernick/config`);
	expect(read().match(/v9\.0\.0/g)).toHaveLength(Object.values(JSON.parse(read()).dependencies).concat(Object.values(JSON.parse(read()).devDependencies)).filter((value) => value.startsWith(`https:`)).length);
	expect(updateProject(target, `9.0.0`)).toEqual([]);
});

describe(`vscode`, () => {
	const project = (tasks) => {
		mkdirSync(join(dir, `.vscode`));
		writeFileSync(join(dir, `package.json`), JSON.stringify({ scripts: { predev: `x`, dev: `astro dev`, preview: `astro preview`, lint: `eslint .`, prepare: `x` } }));
		if (tasks) writeFileSync(join(dir, `.vscode/tasks.json`), tasks);
	};
	const read = () => JSON.parse(readFileSync(join(dir, `.vscode/tasks.json`), `utf8`)).tasks;

	it(`adds a task per script and starts dev on open`, () => {
		project();
		setUpVscode(dir);
		expect(read().map(({ label }) => label)).toEqual([`dev`, `preview`, `lint`]);
		expect(read()[0]).toMatchObject({ isBackground: true, runOptions: { runOn: `folderOpen` } });
		expect(setUpVscode(dir)).toEqual([]);
	});

	it(`keeps existing tasks, and doesn't start a second server on open`, () => {
		const mine = { label: `start`, type: `shell`, command: `op run -- npm run dev`, runOptions: { runOn: `folderOpen` } };
		project(JSON.stringify({ version: `2.0.0`, inputs: [1], tasks: [mine] }));
		setUpVscode(dir);
		expect(read()[0]).toEqual(mine);
		expect(read().filter(({ runOptions }) => runOptions)).toHaveLength(1);
		expect(JSON.parse(readFileSync(join(dir, `.vscode/tasks.json`), `utf8`)).inputs).toEqual([1]);
	});

	it(`won't lose comments unless forced`, () => {
		project(`{ // mine\n"tasks": [] }`);
		expect(() => setUpVscode(dir)).toThrow(/comments/);
		expect(() => setUpVscode(dir, { force: true })).not.toThrow();
	});

	it(`reads JSON with comments, trailing commas and URLs`, () => {
		expect(parseJsonc(`{ "a": "http://x", /* c */ "b": [1, 2, ], // d\n }`)).toEqual({ value: { a: `http://x`, b: [1, 2] }, hadComments: true });
		expect(parseJsonc(`{ "a": "say \\"//\\" , }" }`).value).toEqual({ a: `say "//" , }` });
	});
});
