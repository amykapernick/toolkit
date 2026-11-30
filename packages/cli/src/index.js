#!/usr/bin/env node
import { parseArgs } from 'node:util';
import { addSnippet, createProject, diffSnippet, flavourNames, listSnippets, listTemplates } from './commands.js';
import { setUpVscode } from './vscode.js';

const help = `Usage:
  toolkit list
  toolkit new <template> <folder> [--flavour amyskapers]
  toolkit add <snippet> <folder>     copy a snippet in, to edit as you like
  toolkit diff <snippet> <file>      compare your copy with the toolkit's
  toolkit vscode [folder]            add VS Code tasks for a project's scripts

--force overwrites an existing snippet file, or a tasks.json with comments`;

try {
	const { values, positionals: [command, ...args] } = parseArgs({
		allowPositionals: true,
		options: { flavour: { type: `string`, default: `amyskapers` }, force: { type: `boolean`, default: false } },
	});

	if (command === `list`) {
		console.log(`Templates: ${listTemplates().join(`, `)}\nFlavours:  ${flavourNames.join(`, `)}\nSnippets:  ${listSnippets().join(`, `)}`);
	}
	else if (command === `new` && args.length === 2) {
		console.log(`Created ${createProject(args[0], args[1], { flavour: values.flavour })}`);
	}
	else if (command === `add` && args.length === 2) {
		console.log(`Added ${addSnippet(args[0], args[1], { force: values.force })}`);
	}
	else if (command === `diff` && args.length === 2) {
		process.exitCode = diffSnippet(args[0], args[1]);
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
