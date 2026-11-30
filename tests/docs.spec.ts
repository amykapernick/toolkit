import { expect, test } from '@playwright/test';
import { flavours } from '@amykapernick/tokens';
import { problems, smallTargets } from './axe';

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
			expect(await problems(page)).toEqual([]);
			expect(await smallTargets(page)).toEqual([]);
		});
	}
}

for (const path of [`/`, `/reference/`, `/editor/`]) {
	test(`${path} passes axe`, async ({ page }) => {
		await page.goto(path);
		expect(await problems(page)).toEqual([]);
		expect(await smallTargets(page)).toEqual([]);
	});
}

test(`pages fit a phone`, async ({ page }) => {
	await page.setViewportSize({ width: 375, height: 800 });
	for (const path of [`/`, `/components/`, `/reference/`, `/editor/`]) {
		await page.goto(path);
		expect(await page.evaluate(() => document.documentElement.scrollWidth), path).toBeLessThanOrEqual(375);
	}
});

test(`native modal opens, closes on the backdrop and returns focus`, async ({ page }) => {
	await page.goto(`/components/`);
	const opener = page.getByRole(`button`, { name: `Open native modal` });
	const dialog = page.getByRole(`dialog`, { name: `Native modal` });
	await opener.click();
	await expect(dialog).toBeVisible();
	// Its own padding isn't the backdrop
	const box = (await dialog.boundingBox())!;
	await page.mouse.click(box.x + 5, box.y + 5);
	await expect(dialog).toBeVisible();
	await page.mouse.click(5, 5);
	await expect(dialog).toBeHidden();
	await expect(opener).toBeFocused();
	await opener.click();
	await dialog.getByRole(`button`, { name: `Close` }).click();
	await expect(dialog).toBeHidden();
});

test(`a tooltip shown by hover stays while the pointer is on it, and Escape hides it`, async ({ page }) => {
	await page.goto(`/components/`);
	await expect(page.locator(`astro-island[ssr]`)).toHaveCount(0);
	for (const framework of [`Svelte`, `React`]) {
		const trigger = page.getByRole(`button`, { name: `${framework} tooltip` });
		const tip = page.locator(`#${CSS_escape(await trigger.getAttribute(`aria-describedby`))}`);
		await trigger.hover();
		await expect(tip).toBeVisible();
		await tip.hover();
		await expect(tip).toBeVisible();
		await page.keyboard.press(`Escape`);
		await expect(tip).toBeHidden();
	}
});

test(`flavour editor previews changes and refuses bad values`, async ({ page }) => {
	await page.goto(`/editor/#joey`);
	const light = page.getByRole(`region`, { name: `Joey, light` });
	const primary = () => light.getByRole(`button`, { name: `Save` }).evaluate((node) => getComputedStyle(node).borderTopColor);
	const before = await primary();
	await page.getByLabel(`primary`, { exact: true }).selectOption(`teal`);
	expect(await primary()).not.toBe(before);
	await page.getByLabel(`radius`, { exact: true }).fill(`0; } body { display: none`);
	await expect(page.getByRole(`alert`)).toContainText(`isn't a CSS value`);
	await expect(page.getByRole(`button`, { name: `Save flavours` })).toBeDisabled();
});

test(`flavour editor undoes, reverts, finds, mixes and filters`, async ({ page }) => {
	await page.goto(`/editor/#joey`);
	const radius = page.getByLabel(`radius`, { exact: true });
	const before = await radius.inputValue();
	await radius.fill(`2rem`);
	await page.getByText(/^Changes/).click();
	await expect(page.locator(`#changes li`)).toHaveText(/joey shape radius: .* to 2rem/);
	await page.getByRole(`button`, { name: `Undo` }).click();
	await expect(radius).toHaveValue(before);
	await expect(page.locator(`#changes li`)).toHaveCount(0);
	await radius.fill(`3rem`);
	await page.getByRole(`button`, { name: `Revert joey shape radius` }).click();
	await expect(radius).toHaveValue(before);

	await page.getByText(`Find or mix a colour`).click();
	await page.getByLabel(`Colour to find`).fill(`#374d94`);
	await expect(page.locator(`#nearest li`).first()).toContainText(`navy`);
	const use = page.locator(`#nearest li`).first().getByRole(`button`);
	await expect(use).toBeDisabled();
	const pageColour = page.locator(`#roles-light-page`);
	await pageColour.focus();
	await use.click();
	await expect(pageColour).toHaveValue(`#364c93`);
	await page.getByRole(`button`, { name: `Undo` }).click();

	await page.getByLabel(`First colour`).selectOption(`#000000`);
	await page.getByLabel(`Second colour`).selectOption(`#ffffff`);
	await expect(page.locator(`#mixed`)).toContainText(`#636363`);

	await page.getByLabel(`Filter by name`).fill(`error ink`);
	await expect(page.locator(`#matrix tbody tr`)).toHaveCount(1);
	await page.getByLabel(`Filter by name`).fill(``);
	await page.getByLabel(`Only below AAA`).check();
	await expect(page.locator(`#matrix-status`)).toHaveText(`0 colours`);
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
