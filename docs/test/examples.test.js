import { readdirSync } from 'node:fs';
import { expect, it } from 'vitest';
import * as examples from '../../packages/astro/src/index.ts?raw';

it(`every Astro component has an example, so it's tested`, () => {
	const components = [...examples.default.matchAll(/as (\w+)/g)].map(([, name]) => name).filter((name) => name !== `ThemeScript`);
	const folders = readdirSync(new URL(`../src/examples`, import.meta.url));
	expect(components.filter((name) => !folders.includes(name))).toEqual([]);
});
