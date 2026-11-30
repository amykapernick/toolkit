import { expect, test } from '@playwright/test';
import { problems, smallTargets } from './axe';

// Checks on the checks: axe has its AAA contrast rule off unless it's asked for
test(`5:1 text fails AAA, and small buttons are caught`, async ({ page }) => {
	await page.setContent(`<html lang="en"><title>x</title><main><h1>Hi</h1><p style="color:#6e6e6e;background:#fff">Grey</p><button style="height:20px">Hi</button></main>`);
	expect((await problems(page)).join()).toContain(`color-contrast-enhanced`);
	expect(await smallTargets(page)).toHaveLength(1);
});
