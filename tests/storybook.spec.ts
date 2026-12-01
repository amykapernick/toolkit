import { expect, test } from '@playwright/test';
import { flavours, resolveFlavour, THEMES } from '@amykapernick/tokens';
import { problems, smallTargets } from './axe';
import { stories, storybook } from './site';

const looks = Object.keys(flavours).flatMap((flavour) =>
	[``, ...resolveFlavour(flavour).accents].flatMap((accent) => THEMES.map((theme) => ({ flavour, accent, theme }))));

for (const framework of [`React`, `Svelte`]) {
	for (const id of await stories(framework)) {
		test(`${framework} ${id} in every look`, async ({ page }) => {
			test.setTimeout(120_000);
			// Manual, so the addon doesn't run axe at the same time as this does
			await page.goto(`${storybook(framework)}iframe.html?id=${id}&globals=a11y.manual:!true`);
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
