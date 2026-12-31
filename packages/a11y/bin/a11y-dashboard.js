#!/usr/bin/env node
// Opens the newest dashboard on GitHub, from a11y-dashboard/ on the default branch.
import { execFileSync, spawn } from 'node:child_process';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const git = (...args) => execFileSync(`git`, args, { encoding: `utf8`, maxBuffer: 64 * 1024 * 1024 });
git(`fetch`, `--quiet`, `origin`, `HEAD`);
const file = join(mkdtempSync(join(tmpdir(), `a11y-dashboard-`)), `index.html`);
writeFileSync(file, git(`show`, `FETCH_HEAD:a11y-dashboard/index.html`));
console.log(file);
const [command, ...args] = { darwin: [`open`], win32: [`cmd`, `/c`, `start`, ``] }[process.platform] ?? [`xdg-open`];
spawn(command, [...args, file], { detached: true, stdio: `ignore` }).on(`error`, () => console.log(`Open it in a browser`)).unref();
