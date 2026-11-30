// Writes dist/: one stylesheet per flavour, one with all of them, and tokens.json
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { flavours } from './data.js';
import { resolveFlavour } from './resolve.js';
import { allCss, flavourCss } from './css.js';

const dist = new URL(`../dist/`, import.meta.url);
const names = Object.keys(flavours);
// So a renamed flavour doesn't leave its old stylesheet behind
rmSync(dist, { recursive: true, force: true });
mkdirSync(new URL(`flavours/`, dist), { recursive: true });
for (const name of names) writeFileSync(new URL(`flavours/${name}.css`, dist), flavourCss(name));
writeFileSync(new URL(`all.css`, dist), allCss(names));
writeFileSync(new URL(`tokens.json`, dist), JSON.stringify(Object.fromEntries(names.map((n) => [n, resolveFlavour(n)])), null, `\t`));
console.log(`tokens: ${names.length} flavours (${names.join(`, `)})`);
