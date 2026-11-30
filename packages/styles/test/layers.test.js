import { globSync, readFileSync } from 'node:fs';
import { expect, it } from 'vitest';

const root = new URL(`../../`, import.meta.url).pathname;
const files = globSync([`styles/src/**/*.css`, `markdown/src/*.css`], { cwd: root }).filter((file) => readFileSync(`${root}${file}`, `utf8`).includes(`@layer`));

// Whichever is imported first decides the order, so base styles could otherwise beat components
it.each(files)(`%s puts the layers in order first`, (file) => {
	expect(/@layer[^;{]+[;{]/.exec(readFileSync(`${root}${file}`, `utf8`))[0]).toBe(`@layer toolkit.base, toolkit.components, toolkit.preferences;`);
});
