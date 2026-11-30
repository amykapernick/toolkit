import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import { flavours, resolveFlavour, THEMES } from '@amykapernick/tokens';
import { problems, smallTargets } from './axe';

const looks = Object.keys(flavours).flatMap((flavour) =>
	[``, ...resolveFlavour(flavour).accents].flatMap((accent) => THEMES.map((theme) => ({ flavour, accent, theme }))));

for (const [framework, path] of [[`React`, ``], [`Svelte`, `svelte/`]]) {
	const { entries } = JSON.parse(readFileSync(`storybook-static/${path}index.json`, `utf8`)) as { entries: Record<string, { id: string; type: string }> };

	for (const { id, type } of Object.values(entries)) {
		if (type !== `story`) continue;
		test(`${framework} ${id} in every look`, async ({ page }) => {
			test.setTimeout(120_000);
			// Manual, so the addon doesn't run axe at the same time as this does
			await page.goto(`http://localhost:4398/${path}iframe.html?id=${id}&globals=a11y.manual:!true`);
			await expect(page.locator(`#storybook-root > *`).first()).toBeAttached();
			expect(await smallTargets(page)).toEqual([]);
			// What the toolbar sets, without reloading the story for each of them
			for (const look of looks) {
				await page.evaluate((values) => Object.assign(document.documentElement.dataset, values), look);
				expect(await problems(page), JSON.stringify(look)).toEqual([]);
			}
		});
	}
}
