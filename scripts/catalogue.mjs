// npm run catalogue: lists your GitHub repos, and what each has that could be shared, in
// catalogue.local.md. That file is gitignored because it names private repos.
import { execFileSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';

const gh = (...args) => JSON.parse(execFileSync(`gh`, args, { encoding: `utf8`, maxBuffer: 64e6, stdio: [`ignore`, `pipe`, `ignore`] }));
const shared = /^\.github\/(workflows|actions|scripts)\/|(^|\/)config\/[^/]+\.(c|m)?js$|(^|\/)(utils|scripts)\/[^/]+\.(c|m)?[jt]s$|(^|\/)components\/.+\.(svelte|tsx|astro)$/;
const repos = gh(`repo`, `list`, `--limit`, `400`, `--source`, `--no-archived`, `--json`, `name,visibility,pushedAt`, `--jq`, `sort_by(.pushedAt) | reverse`);

// file name -> Map of content hash -> repos, so identical copies can be told from drifted ones
const copies = new Map();
const ignored = /^(index|package|main|types|styles|client|helpers)\./;

const sections = repos.map(({ name, visibility, pushedAt }) => {
	let files = [];
	try {
		const { tree } = gh(`api`, `repos/{owner}/${name}/git/trees/HEAD?recursive=1`.replace(`{owner}`, owner()));
		const matches = tree.filter(({ type, path }) => type === `blob` && shared.test(path));
		files = matches.map(({ path }) => path);
		for (const { path, sha } of matches) {
			// A component folder's name says more than "index"
			const parts = path.split(`/`);
			const file = parts.at(-1);
			const key = ignored.test(file) ? (path.includes(`/components/`) ? parts.slice(-2).join(`/`) : null) : file;
			if (!key) continue;
			if (!copies.has(key)) copies.set(key, new Map());
			copies.get(key).set(sha, [...(copies.get(key).get(sha) ?? []), name]);
		}
	}
	catch { /* empty repo */ }
	const list = files.slice(0, 80).map((path) => `- ${path}`).join(`\n`);
	return `## ${name}\n\n${visibility.toLowerCase()}, last pushed ${pushedAt.slice(0, 10)}, ${files.length} shareable files\n\n${list}`;
});

function owner() {
	owner.value ??= gh(`api`, `user`).login;
	return owner.value;
}

const repeated = [...copies]
	.map(([key, versions]) => ({ key, repos: [...new Set([...versions.values()].flat())], versions: versions.size }))
	.filter((entry) => entry.repos.length > 1)
	.sort((a, b) => b.repos.length - a.repos.length || a.key.localeCompare(b.key))
	.map((entry) => `| ${entry.key} | ${entry.repos.length} | ${entry.versions} | ${entry.repos.join(`, `)} |`)
	.join(`\n`);

writeFileSync(`catalogue.local.md`, `# Catalogue\n\n## Repeated across repos\n\n| File | Repos | Versions | Where |\n|---|---|---|---|\n${repeated}\n\n${sections.join(`\n\n`)}\n`);
console.log(`catalogue.local.md: ${repos.length} repos`);
