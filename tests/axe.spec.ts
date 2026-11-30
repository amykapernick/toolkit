import { writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { expect, test } from '@playwright/test';
import { runPa11y } from '@amykapernick/a11y';
import { problems, smallTargets } from './axe';

// Checks on the checks: axe has its AAA contrast rule off unless it's asked for
test(`5:1 text fails AAA, and small buttons are caught`, async ({ page }) => {
	await page.setContent(`<html lang="en"><title>x</title><main><h1>Hi</h1><p style="color:#6e6e6e;background:#fff">Grey</p><button style="height:20px">Hi</button></main>`);
	expect((await problems(page)).join()).toContain(`color-contrast-enhanced`);
	expect(await smallTargets(page)).toHaveLength(1);
});

test(`pa11y fails a broken component, and only looks inside it`, async ({}, testInfo) => {
	const target = (name: string, html: string) => {
		const file = testInfo.outputPath(`${name}.html`);
		writeFileSync(file, `<!doctype html><html lang="en"><title>x</title><img src="outside.png"><div id="storybook-root">${html}</div></html>`);
		return { component: `Test`, name, look: ``, root: `#storybook-root`, url: pathToFileURL(file).href };
	};
	const [broken, fine] = await runPa11y([
		target(`broken`, `<img src="a.png"><p style="color:#999;background:#fff">Grey</p>`),
		target(`fine`, `<p style="color:#000;background:#fff">Black</p>`),
	], { level: `AAA` });
	expect([broken.failed, fine.failed]).toEqual([null, null]);
	const codes = broken.issues.filter(({ type }) => type === `error`).map(({ code }) => code).join();
	expect(codes).toContain(`image-alt`);
	expect(codes).toContain(`color-contrast`);
	expect(codes).toContain(`Guideline1_1`);
	expect(fine.issues.filter(({ type }) => type === `error`)).toEqual([]);
});
