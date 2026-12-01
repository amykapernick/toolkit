import { readFileSync, readdirSync } from 'node:fs';
import * as react from '@amykapernick/react';
import { expect, it } from 'vitest';

const packages = new URL(`../../packages/`, import.meta.url);
const names = (folder, pattern) => readdirSync(new URL(folder, packages)).flatMap((file) => pattern.exec(file)?.[1] ?? []);
const svelte = names(`svelte/src`, /^(.+)\.svelte$/);

it(`every component is exported from Svelte, with its types`, () => {
	for (const file of [`index.js`, `index.d.ts`]) {
		const text = readFileSync(new URL(`svelte/src/${file}`, packages), `utf8`);
		expect(svelte.filter((name) => !text.includes(`as ${name} }`)), file).toEqual([]);
	}
});

it(`every component is in React too`, () => {
	expect(svelte.filter((name) => !react[name])).toEqual([]);
	expect(Object.keys(react).filter((name) => /^[A-Z]/.test(name) && !svelte.includes(name))).toEqual([]);
});

it(`every component has stories in both`, () => {
	const shared = readFileSync(new URL(`react/stories/Components.stories.tsx`, packages), `utf8`);
	const stories = names(`react/stories`, /^(.+)\.stories\.tsx$/);
	expect(svelte.filter((name) => !stories.includes(name) && !shared.includes(`<ui.${name} `))).toEqual([]);
	expect(svelte.filter((name) => !names(`svelte/stories`, /^(.+)\.stories\.svelte$/).includes(name))).toEqual([]);
});
