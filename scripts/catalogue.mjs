// npm run catalogue: lists your GitHub repos, and what each has that could be shared, in
// catalogue.local.md. That file is gitignored because it names private repos.
import { execFileSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';

const gh = (...args) => JSON.parse(execFileSync(`gh`, args, { encoding: `utf8`, maxBuffer: 64e6, stdio: [`ignore`, `pipe`, `ignore`] }));
const shared = /^\.github\/(workflows|actions|scripts)\/|(^|\/)config\/[^/]+\.(c|m)?js$|(^|\/)(utils|scripts)\/[^/]+\.(c|m)?[jt]s$|(^|\/)components\/.+\.(svelte|tsx|astro)$/;
const repos = gh(`repo`, `list`, `--limit`, `400`, `--source`, `--no-archived`, `--json`, `name,visibility,pushedAt`, `--jq`, `sort_by(.pushedAt) | reverse`);

const sections = repos.map(({ name, visibility, pushedAt }) => {
	let files = [];
	try {
		const { tree } = gh(`api`, `repos/{owner}/${name}/git/trees/HEAD?recursive=1`.replace(`{owner}`, owner()));
		files = tree.filter(({ type, path }) => type === `blob` && shared.test(path)).map(({ path }) => path);
	}
	catch { /* empty repo */ }
	const list = files.slice(0, 80).map((path) => `- ${path}`).join(`\n`);
	return `## ${name}\n\n${visibility.toLowerCase()}, last pushed ${pushedAt.slice(0, 10)}, ${files.length} shareable files\n\n${list}`;
});

function owner() {
	owner.value ??= gh(`api`, `user`).login;
	return owner.value;
}

writeFileSync(`catalogue.local.md`, `# Catalogue\n\n${sections.join(`\n\n`)}\n`);
console.log(`catalogue.local.md: ${repos.length} repos`);
