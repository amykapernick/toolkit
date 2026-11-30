import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { flavours } from '@amykapernick/tokens';

for (const flavour of Object.keys(flavours)) {
	for (const theme of [`light`, `dark`]) {
		test(`${flavour} ${theme} components pass axe`, async ({ page }) => {
			await page.addInitScript(([f, t]) => {
				localStorage.setItem(`flavour`, f);
				localStorage.setItem(`theme`, t);
			}, [flavour, theme]);
			await page.goto(`/components/`);
			await expect(page.getByRole(`heading`, { level: 1 })).toHaveText(`Components`);
			await expect(page.locator(`html`)).toHaveAttribute(`data-flavour`, flavour);
			const { violations } = await new AxeBuilder({ page }).withTags([`wcag2a`, `wcag2aa`, `wcag21aa`, `wcag22aa`]).analyze();
			expect(violations.map(({ id, nodes }) => `${id}: ${nodes.map((n) => n.html).join(`, `)}`)).toEqual([]);
		});
	}
}

for (const path of [`/`, `/reference/`]) {
	test(`${path} passes axe`, async ({ page }) => {
		await page.goto(path);
		const { violations } = await new AxeBuilder({ page }).analyze();
		expect(violations.map(({ id, nodes }) => `${id}: ${nodes.map((n) => n.html).join(`, `)}`)).toEqual([]);
	});
}

test(`pages fit a phone`, async ({ page }) => {
	await page.setViewportSize({ width: 375, height: 800 });
	for (const path of [`/`, `/components/`, `/reference/`]) {
		await page.goto(path);
		expect(await page.evaluate(() => document.documentElement.scrollWidth), path).toBeLessThanOrEqual(375);
	}
});

for (const framework of [`Svelte`, `React`]) {
	test(`${framework} modal, tabs and tooltip work by keyboard`, async ({ page }) => {
		await page.goto(`/components/`);
		// Astro drops the ssr attribute once an island has hydrated; before that, clicks do nothing
		await expect(page.locator(`astro-island[ssr]`)).toHaveCount(0);
		const opener = page.getByRole(`button`, { name: `Open ${framework} modal` });
		const dialog = page.getByRole(`dialog`, { name: `${framework} modal` });
		// Twice, as reopening straight after Escape once raced with the dialog's late close event
		for (let i = 0; i < 2; i += 1) {
			await opener.press(`Enter`);
			await expect(dialog).toBeVisible();
			await page.keyboard.press(`Escape`);
			await expect(dialog).toBeHidden();
			await expect(opener).toBeFocused();
		}
		await opener.click();
		await page.mouse.click(5, 5);
		await expect(dialog).toBeHidden();

		const tabs = page.getByRole(`tablist`, { name: `${framework} tabs` });
		await tabs.getByRole(`tab`, { name: `Details` }).press(`ArrowRight`);
		await expect(tabs.getByRole(`tab`, { name: `History` })).toBeFocused();
		await expect(tabs.getByRole(`tab`, { name: `History` })).toHaveAttribute(`aria-selected`, `true`);

		const trigger = page.getByRole(`button`, { name: `${framework} tooltip` });
		await page.mouse.move(0, 0);
		await trigger.focus();
		const tip = page.locator(`#${CSS_escape(await trigger.getAttribute(`aria-describedby`))}`);
		await expect(tip).toBeVisible();
		await page.keyboard.press(`Escape`);
		await expect(tip).toBeHidden();
	});
}

// Generated ids can hold characters that mean something in a selector
function CSS_escape(id: string | null) {
	return (id ?? ``).replace(/[^\w-]/g, (c) => `\\${c}`);
}
