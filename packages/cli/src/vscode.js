import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

/** JSON with comments and trailing commas, as VS Code allows */
export const parseJsonc = (text) => {
	let out = ``;
	let hadComments = false;
	for (let i = 0; i < text.length; i += 1) {
		if (text[i] === `"`) {
			const start = i;
			for (i += 1; text[i] !== `"` && i < text.length; i += 1) if (text[i] === `\\`) i += 1;
			out += text.slice(start, i + 1);
		}
		else if (text.startsWith(`//`, i)) {
			hadComments = true;
			while (i + 1 < text.length && text[i + 1] !== `\n`) i += 1;
		}
		else if (text.startsWith(`/*`, i)) {
			hadComments = true;
			i = text.indexOf(`*/`, i) + 1;
		}
		else if (text[i] === `,` && /^\s*[\]}]/.test(text.slice(i + 1).replace(/^(\s|\/\/.*|\/\*[^]*?\*\/)*/, ``))) continue;
		else out += text[i];
	}
	return { value: JSON.parse(out), hadComments };
};

const isServer = (name, command) => /^(dev|start|preview|storybook)(:|$)|watch/.test(name) || /\b(astro|vite|vite dev|storybook|wrangler|netlify) dev\b/.test(command);

const serverMatcher = (command) => ({
	owner: /astro/.test(command) ? `astro` : `server`,
	pattern: { regexp: `\\[ERROR\\]\\s+(.*)$`, message: 1 },
	background: { activeOnStart: true, beginsPattern: `astro\\s+v\\d|\\[vite\\]|VITE`, endsPattern: `ready in|Local` },
});

const matcherFor = (name, command) => {
	if (/eslint/.test(command)) return [`$eslint-stylish`];
	if (/\btsc\b/.test(command)) return /watch|-w\b/.test(command) ? `$tsc-watch` : `$tsc`;
	return [];
};

/** A VS Code task for each npm script. The dev server starts when the folder opens */
export const tasksFor = (scripts) => {
	const names = Object.keys(scripts).filter((name) => !/^(pre|post)(?!view)/.test(name) && !/^prepare/.test(name));
	const onOpen = [`dev`, `start`].find((name) => names.includes(name));
	const defaults = { build: `build`, test: `test` };

	return names.map((name) => {
		const command = scripts[name];
		const task = { label: name, detail: command, type: `npm`, script: name };
		if (isServer(name, command)) {
			return {
				...task,
				isBackground: true,
				...(name === onOpen && { runOptions: { runOn: `folderOpen` } }),
				presentation: { reveal: `always`, panel: `dedicated`, group: `servers` },
				problemMatcher: serverMatcher(command),
			};
		}
		const group = defaults[name] ?? (/^(build|test)(:|$)/.exec(name)?.[1]);
		return {
			...task,
			...(group && { group: defaults[name] ? { kind: group, isDefault: true } : group }),
			problemMatcher: matcherFor(name, command),
		};
	});
};

const frameworkOf = ({ dependencies = {}, devDependencies = {} }) => {
	const all = { ...dependencies, ...devDependencies };
	return { astro: `astro` in all, svelte: `svelte` in all, react: `react` in all, azure: `@azure/functions` in all };
};

const settingsFor = ({ astro, svelte, react }) => ({
	'editor.formatOnSave': true,
	'editor.defaultFormatter': `esbenp.prettier-vscode`,
	'editor.codeActionsOnSave': { 'source.fixAll.eslint': `explicit`, 'source.fixAll.stylelint': `explicit` },
	'prettier.configPath': `./config/prettier.config.mjs`,
	'eslint.options': { overrideConfigFile: `./config/eslint.config.mjs` },
	'eslint.validate': [`javascript`, `typescript`, ...(react ? [`javascriptreact`, `typescriptreact`] : []), ...(astro ? [`astro`] : []), ...(svelte ? [`svelte`] : [])],
	'css.validate': false,
	'stylelint.configFile': `./config/stylelint.config.mjs`,
	'stylelint.validate': [`css`, `postcss`, ...(astro ? [`astro`] : []), ...(svelte ? [`svelte`] : [])],
	...(astro && { '[astro]': { 'editor.defaultFormatter': `astro-build.astro-vscode` } }),
	...(svelte && { '[svelte]': { 'editor.defaultFormatter': `svelte.svelte-vscode` } }),
});

const extensionsFor = ({ astro, svelte, azure }) => ({
	recommendations: [
		`dbaeumer.vscode-eslint`, `stylelint.vscode-stylelint`, `esbenp.prettier-vscode`,
		...(astro ? [`astro-build.astro-vscode`] : []),
		...(svelte ? [`svelte.svelte-vscode`] : []),
		...(azure ? [`ms-azuretools.vscode-azurefunctions`] : []),
	],
});

/**
 * Adds VS Code tasks for a project's scripts, and settings and extensions if it has none.
 * Tasks it already has are left as they are.
 */
export const setUpVscode = (folder, { force = false } = {}) => {
	const pkgPath = join(folder, `package.json`);
	if (!existsSync(pkgPath)) throw new Error(`${folder} has no package.json`);
	const pkg = JSON.parse(readFileSync(pkgPath, `utf8`));
	const dir = join(folder, `.vscode`);
	const write = (file, value) => writeFileSync(join(dir, file), `${JSON.stringify(value, null, `\t`)}\n`);
	const done = [];
	mkdirSync(dir, { recursive: true });

	const tasksPath = join(dir, `tasks.json`);
	const existing = existsSync(tasksPath) ? parseJsonc(readFileSync(tasksPath, `utf8`)) : { value: { version: `2.0.0`, tasks: [] }, hadComments: false };
	const current = existing.value.tasks ?? [];
	const covered = new Set(current.flatMap(({ label, script }) => [label, script]));
	const opensSomething = current.some(({ runOptions }) => runOptions?.runOn === `folderOpen`);
	const added = tasksFor(pkg.scripts ?? {})
		.filter(({ script }) => !covered.has(script))
		.map(({ runOptions, ...task }) => (runOptions && !opensSomething ? { ...task, runOptions } : task));
	if (added.length) {
		if (existing.hadComments && !force) throw new Error(`${tasksPath} has comments, which rewriting would lose. Use --force to rewrite it anyway`);
		write(`tasks.json`, { ...existing.value, tasks: [...current, ...added] });
		done.push(`${added.length} tasks: ${added.map(({ label }) => label).join(`, `)}`);
	}

	const framework = frameworkOf(pkg);
	for (const [file, value] of [[`settings.json`, settingsFor(framework)], [`extensions.json`, extensionsFor(framework)]]) {
		if (existsSync(join(dir, file))) continue;
		write(file, value);
		done.push(file);
	}
	return done;
};
