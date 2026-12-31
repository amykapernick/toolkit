#!/usr/bin/env node
// usage: library sync [collection | owner/<slug>] | library import <folder> <set> | library svgrepo <collection url…>
//        | library font <fontsource id> [weights] | library install <font id…> | library uninstall <font id…>
//        | library clean [set] | library fonts <folder> | library sets <folder> | library nucleo <Nucleo folder> | library fontbase <FontBase folder> [collections to skip, like "Windows,Amy's Kapers"]
import { readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { addFromFontsource, installFont, uninstallFont } from '../src/lib/server/fonts.ts';
import { addFonts, importFontBase, importNucleo } from '../src/lib/server/importers.ts';
import { addIcons, cleanIcons, readFolder, rescan } from '../src/lib/server/library.ts';
import { importCollection } from '../src/lib/server/svgrepo.ts';
import { sync, syncAll } from '../src/lib/server/sync.ts';

const usage = `usage: library sync [collection | owner/<slug>] | library import <folder> <set> | library svgrepo <collection url…>
       library font <fontsource id> [weights, like 400,700] | library install <font id…> | library uninstall <font id…>
       library clean [set] (runs config/svgo.config.mjs over icons already in the library)
       library fonts <folder> (every font file in it) | library sets <folder> (each folder in it is a set) | library nucleo <Nucleo folder> | library fontbase <FontBase folder> [collections to skip]`;
const [command, ...args] = process.argv.slice(2);
const report = ({ slug, folder, written = [], removed = [], missing = [], error }) =>
	console.log(error ? `${slug}: ${error}` : `${slug} → ${folder}: ${written.length} written, ${removed.length} removed${missing.length ? `, missing ${missing.join(`, `)}` : ``}`);

if (command === `sync`) {
	if (args[0]) report({ slug: args[0], ...sync(args[0]) });
	else syncAll().forEach(report);
}
else if (command === `import` && args.length === 2) {
	console.log(`Added ${addIcons(args[1], readFolder(args[0])).length} icons to ${args[1]}`);
}
else if (command === `clean` && args.length <= 1) {
	await rescan();
	const { checked, changed, saved } = await cleanIcons(args[0], console.log);
	console.log(`Checked ${checked} icons: cleaned ${changed}, ${Math.round(saved / 1024)} KB smaller`);
}
else if (command === `sets` && args.length === 1) {
	for (const name of readdirSync(args[0]).sort()) {
		if (!statSync(join(args[0], name)).isDirectory() || name.startsWith(`.`) || name === `__MACOSX`) continue;
		console.log(`${name}: ${addIcons(name, readFolder(join(args[0], name))).length}`);
	}
}
else if (command === `fonts` && args.length === 1) {
	const files = readdirSync(args[0], { recursive: true, withFileTypes: true })
		.filter((entry) => entry.isFile() && /\.(ttf|otf|woff2?)$/i.test(entry.name) && !entry.parentPath.includes(`__MACOSX`))
		.map((entry) => join(entry.parentPath, entry.name));
	const { families } = await addFonts(files, () => null, console.log);
	console.log(`Added ${files.length} files in ${families.length} families: ${families.join(`, `)}`);
}
else if (command === `nucleo` && args.length === 1) {
	const { icons, collections } = importNucleo(args[0], console.log);
	console.log(`Added ${icons} icons${collections.length ? `, and collections ${collections.join(`, `)}` : ``}`);
}
else if (command === `fontbase` && args.length >= 1) {
	const { families, owners, missing } = await importFontBase(args[0], console.log, args[1]?.split(`,`) ?? []);
	console.log(`Added ${families} families. Projects: ${owners.join(`, `)}`);
	if (missing.length) console.log(`Not found in FontBase's folders: ${missing.join(`; `)}`);
}
else if (command === `svgrepo` && args.length) {
	await rescan();
	for (const url of args) {
		const { set, added, total, failed, source } = await importCollection(url, process.stdout.isTTY ? console.log : undefined);
		console.log(`${set}: added ${added}, ${total} in the collection. Licence: ${source.licence}${failed.length ? `. Missing on SVG Repo: ${failed.join(`, `)}` : ``}`);
	}
}
else if (command === `font` && args.length >= 1) {
	const { family, added } = await addFromFontsource(args[0], (args[1] ?? `400,700`).split(`,`), [`normal`]);
	console.log(`Added ${family}: ${added} weights`);
}
else if ((command === `install` || command === `uninstall`) && args.length) {
	for (const id of args) {
		if (command === `install`) console.log(`Installed ${id}: ${installFont(id)} files`);
		else {
			uninstallFont(id);
			console.log(`Uninstalled ${id}`);
		}
	}
}
else {
	console.log(usage);
	process.exitCode = 1;
}
