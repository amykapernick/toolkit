#!/usr/bin/env node
// Tests components (and pages) with pa11y, and adds the results to a dashboard.
//
// usage: pa11y-components --config config/pa11y.config.mjs [--only button] [--list]
//   --only tests what has that in its name, without changing the dashboard
import { spawn } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';
import { siteFetch } from '../src/auth.js';
import { renderDashboard } from '../src/dashboard.js';
import { addRun, emptyHistory } from '../src/history.js';
import { exampleTargets, pageTargets, runPa11y, storybookTargets } from '../src/pa11y.js';

const { values } = parseArgs({ options: { config: { type: `string`, default: `config/pa11y.config.mjs` }, only: { type: `string` }, list: { type: `boolean`, default: false } } });

/** @type {import('../src/index.js').Pa11yConfig} */
const { storybooks = [], examples = [], pages = [], command, level, ignore, title, repository, out = `a11y-dashboard` } = (await import(pathToFileURL(resolve(values.config)))).default;

const urls = [...storybooks, ...examples, ...pages].map(({ url }) => url);
const answers = (url) => siteFetch(url).then(({ ok }) => ok, () => false);
const allAnswer = async () => (await Promise.all(urls.map(answers))).every(Boolean);

let server;
if (command && !await allAnswer()) {
	// Its own group, so everything it started stops with it
	server = spawn(command, { shell: true, detached: true, stdio: `ignore` });
	const stop = Date.now() + 60_000;
	while (!await allAnswer()) {
		if (Date.now() > stop) {
			process.kill(-server.pid);
			throw new Error(`${command} didn't start ${urls.join(`, `)}`);
		}
		await new Promise((done) => { setTimeout(done, 500); });
	}
}

try {
	const all = [...(await Promise.all([...storybooks.map(storybookTargets), ...examples.map(exampleTargets)])).flat(), ...pages.flatMap(pageTargets)];
	const only = values.only?.toLowerCase();
	const targets = only ? all.filter(({ component, name }) => `${component} ${name}`.toLowerCase().includes(only)) : all;
	console.log(`${targets.length} tests`);

	if (values.list) for (const { component, name, look } of targets) console.log(`${component}, ${name} ${look}`);
	else {
		const results = await runPa11y(targets, {
			level,
			ignore,
			onResult: ({ component, name, look, issues, failed }) => {
				const errors = issues.filter(({ type }) => type === `error`);
				if (!failed && !errors.length) return;
				console.log(`✗ ${component}, ${name} ${look}${failed ? `: ${failed}` : ``}`);
				for (const { message, selector, code } of errors) console.log(`    ${message}\n      ${selector}\n      ${code}`);
			},
		});

		if (!only) {
			const file = join(out, `history.json`);
			let history;
			try {
				history = JSON.parse(readFileSync(file, `utf8`));
			}
			catch (error) {
				// Only a missing one starts again: a broken one shouldn't lose what was there
				if (error.code !== `ENOENT`) throw error;
				history = emptyHistory();
			}
			const next = addRun(history, results, { date: new Date().toISOString(), commit: process.env.COMMIT || process.env.GITHUB_SHA });
			mkdirSync(out, { recursive: true });
			writeFileSync(file, `${JSON.stringify(next, null, `\t`)}\n`);
			writeFileSync(join(out, `index.html`), renderDashboard(next, { title, repository, level }));
			console.log(`Dashboard: ${join(out, `index.html`)}`);
		}

		const bad = results.filter(({ failed, issues }) => failed || issues.some(({ type }) => type === `error`));
		console.log(`${results.length - bad.length} passed, ${bad.length} failed`);
		process.exitCode = bad.length ? 1 : 0;
	}
}
finally {
	if (server) process.kill(-server.pid);
}
