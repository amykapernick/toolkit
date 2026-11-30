import { spawnSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { setUpVscode } from './vscode.js';

const root = fileURLToPath(new URL(`../`, import.meta.url));
const templatesDir = join(root, `templates`);
const snippetsDir = join(root, `snippets`);

// Kept in step with @amykapernick/tokens by a test, so the CLI needs no dependencies
export const flavourNames = [`amyskapers`, `blog`, `talks`, `family`, `joey`, `wedding`, `aimhigher`];
export const levels = [`AA`, `AAA`];
const releases = `https://github.com/amykapernick/toolkit/releases/download`;
const { version } = JSON.parse(readFileSync(join(root, `package.json`), `utf8`));
export const listTemplates = () => readdirSync(templatesDir).filter((name) => name !== `base`);
export const listSnippets = () => readdirSync(snippetsDir);

const oneOf = (kind, value, options) => {
	if (!options.includes(value)) throw new Error(`Unknown ${kind} "${value}". Use one of: ${options.join(`, `)}`);
};

export const createProject = (template, folder, { flavour = `amyskapers`, level = `AA` } = {}) => {
	oneOf(`template`, template, listTemplates());
	oneOf(`flavour`, flavour, flavourNames);
	oneOf(`level`, level, levels);
	const target = resolve(folder);
	if (existsSync(target) && readdirSync(target).length) throw new Error(`${target} isn't empty`);
	const name = basename(target).toLowerCase().replace(/[^a-z0-9._-]+/g, `-`);

	for (const source of [`base`, template]) {
		const from = join(templatesDir, source);
		for (const entry of readdirSync(from, { recursive: true, withFileTypes: true })) {
			if (!entry.isFile()) continue;
			const path = join(entry.parentPath, entry.name);
			// npm leaves .gitignore and .npmrc out of packages, so they're stored as .tmpl
			const to = join(target, path.slice(from.length)).replace(/\.tmpl$/, ``);
			mkdirSync(dirname(to), { recursive: true });
			writeFileSync(to, readFileSync(path, `utf8`).replaceAll(`{{name}}`, name).replaceAll(`{{flavour}}`, flavour).replaceAll(`{{level}}`, level).replaceAll(`{{toolkit}}`, `${releases}/v${version}`));
		}
	}
	setUpVscode(target);
	return target;
};

export const addSnippet = (snippet, folder, { force = false } = {}) => {
	oneOf(`snippet`, snippet, listSnippets());
	const to = join(resolve(folder), snippet);
	if (existsSync(to) && !force) throw new Error(`${to} already exists. Compare with "toolkit diff", or use --force`);
	mkdirSync(dirname(to), { recursive: true });
	copyFileSync(join(snippetsDir, snippet), to);
	return to;
};

/** 0 if they match, 1 if they differ */
export const diffSnippet = (snippet, file) => {
	oneOf(`snippet`, snippet, listSnippets());
	if (!existsSync(file)) throw new Error(`${file} doesn't exist`);
	return spawnSync(`diff`, [`-u`, join(snippetsDir, snippet), file], { stdio: `inherit` }).status ?? 1;
};

/** The newest release's version */
export const latestVersion = async () => {
	const response = await fetch(`https://api.github.com/repos/amykapernick/toolkit/releases/latest`);
	if (!response.ok) throw new Error(`GitHub gave ${response.status} for the newest release`);
	return (await response.json()).tag_name.replace(/^v/, ``);
};

/** Moves every toolkit package in a project to one version, giving the names of those that changed */
export const updateProject = (folder, to) => {
	const path = join(folder, `package.json`);
	const before = readFileSync(path, `utf8`);
	const changed = [];
	const after = before.replace(/"(@amykapernick\/([\w-]+))":(\s*)"https:\/\/github\.com\/amykapernick\/toolkit\/releases\/download\/v([^/]+)\/[^"]+"/g, (match, name, file, space, from) => {
		if (from !== to) changed.push(name);
		return `"${name}":${space}"${releases}/v${to}/${file}.tgz"`;
	});
	if (changed.length) writeFileSync(path, after);
	return changed;
};
