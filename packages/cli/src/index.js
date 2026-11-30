#!/usr/bin/env node
import { createInterface } from 'node:readline/promises';
import { parseArgs } from 'node:util';
import { addSnippet, createProject, diffSnippet, flavourNames, latestVersion, listSnippets, listTemplates, updateProject } from './commands.js';
import { setUpVscode } from './vscode.js';

const help = `Usage:
  toolkit list
  toolkit new <template> <folder> [--flavour amyskapers] [--level AA]
  toolkit add <snippet> <folder>     copy a snippet in, to edit as you like
  toolkit diff <snippet> <file>      compare your copy with the toolkit's
  toolkit update [version]           move a project's toolkit packages to a release, the newest unless given
  toolkit vscode [folder]            add VS Code tasks for a project's scripts

--force overwrites an existing snippet file, or a tasks.json with comments`;

/** Every project chooses, but it's usually AA */
const askLevel = async () => {
	if (!process.stdin.isTTY) return `AA`;
	const prompt = createInterface({ input: process.stdin, output: process.stdout });
	const answer = await prompt.question(`Accessibility level that has to pass, AA or AAA? (AA) `);
	prompt.close();
	return answer.trim().toUpperCase() || `AA`;
};

try {
	const { values, positionals: [command, ...args] } = parseArgs({
		allowPositionals: true,
		options: { flavour: { type: `string`, default: `amyskapers` }, level: { type: `string` }, force: { type: `boolean`, default: false } },
	});

	if (command === `list`) {
		console.log(`Templates: ${listTemplates().join(`, `)}\nFlavours:  ${flavourNames.join(`, `)}\nSnippets:  ${listSnippets().join(`, `)}`);
	}
	else if (command === `new` && args.length === 2) {
		console.log(`Created ${createProject(args[0], args[1], { flavour: values.flavour, level: values.level ?? await askLevel() })}`);
	}
	else if (command === `add` && args.length === 2) {
		console.log(`Added ${addSnippet(args[0], args[1], { force: values.force })}`);
	}
	else if (command === `diff` && args.length === 2) {
		process.exitCode = diffSnippet(args[0], args[1]);
	}
	else if (command === `update` && args.length <= 1) {
		const version = args[0] ?? await latestVersion();
		const changed = updateProject(`.`, version);
		console.log(changed.length ? `${changed.join(`, `)} to ${version}. Now run npm install` : `Already on ${version}`);
	}
	else if (command === `vscode` && args.length <= 1) {
		console.log(setUpVscode(args[0] ?? `.`, { force: values.force }).join(`\n`) || `Nothing to add`);
	}
	else {
		console.log(help);
		process.exitCode = command ? 1 : 0;
	}
}
catch (error) {
	console.error(error.message);
	process.exitCode = 1;
}
