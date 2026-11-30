// Gives every package a version, then commits and tags it
import { execFileSync } from 'node:child_process';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';

const run = (command, ...args) => execFileSync(command, args, { encoding: `utf8`, stdio: [`ignore`, `pipe`, `inherit`] });
const [version] = process.argv.slice(2);

if (!/^\d+\.\d+\.\d+$/.test(version ?? ``)) {
	console.error(`Usage: npm run release -- 1.2.3`);
	process.exit(1);
}
if (run(`git`, `status`, `--porcelain`)) {
	console.error(`Commit everything first`);
	process.exit(1);
}

for (const name of readdirSync(`packages`)) {
	const path = `packages/${name}/package.json`;
	writeFileSync(path, readFileSync(path, `utf8`).replace(/"version": "[^"]+"/, `"version": "${version}"`));
}
writeFileSync(`README.md`, readFileSync(`README.md`, `utf8`).replace(/download\/v[\d.]+\//g, `download/v${version}/`));
run(`npm`, `install`, `--package-lock-only`);
if (run(`git`, `status`, `--porcelain`)) {
	run(`git`, `add`, `-A`);
	run(`git`, `commit`, `-m`, `Release ${version}`);
}
run(`git`, `tag`, `v${version}`);
console.log(`Tagged v${version}. Push with: git push origin prod v${version}`);
