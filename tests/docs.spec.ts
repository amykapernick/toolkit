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

for (const path of [`/`, `/content/`, `/accessibility/`, `/reference/`, `/editor/`]) {
	test(`${path} passes axe`, async ({ page }) => {
		await page.goto(path);
		expect(await problems(page)).toEqual([]);
		expect(await smallTargets(page)).toEqual([]);
	});
}

test(`pages fit a phone`, async ({ page }) => {
	await page.setViewportSize({ width: 375, height: 800 });
	for (const path of [`/`, `/components/`, `/content/`, `/accessibility/`, `/reference/`, `/editor/`]) {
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

test(`flavour editor edits, undoes and refuses bad values`, async ({ page }) => {
	await page.goto(`/editor/#components-button`);
	await page.getByRole(`combobox`, { name: `Flavour` }).selectOption(`joey`);
	await expect(page.getByRole(`columnheader`, { name: `Joey light` }).first()).toBeVisible();
	const text = page.getByRole(`row`, { name: /^text primary_text/ }).first().getByRole(`button`).first();
	const before = await text.innerText();
	await text.click();
	const picker = page.getByRole(`dialog`);
	await picker.getByLabel(`Value`).fill(`nope`);
	await expect(picker.getByRole(`button`, { name: `Apply`, exact: true })).toBeDisabled();
	await picker.getByLabel(`Value`).fill(`yellow/base`);
	await picker.getByRole(`button`, { name: `Apply`, exact: true }).click();
	await expect(picker).toBeHidden();
	await expect(text).toContainText(`yellow/base`);
	await page.getByRole(`button`, { name: `Undo` }).click();
	await expect(text).toHaveText(before);
});

test(`flavour editor's tabs and filters work`, async ({ page }) => {
	await page.goto(`/editor/`);
	await page.getByRole(`searchbox`, { name: `Find a component` }).fill(`dang`);
	await expect(page.getByRole(`link`, { name: `button component`, exact: true })).toBeVisible();
	await expect(page.getByRole(`link`, { name: `tabs component`, exact: true })).toBeHidden();
	await page.getByRole(`link`, { name: `All colours` }).click();
	await page.getByRole(`searchbox`, { name: `Filter` }).fill(`error ink`);
	await expect(page.locator(`tbody tr`)).toHaveCount(1);
	await page.getByRole(`link`, { name: `Palette` }).click();
	await page.getByLabel(`Find a colour`).fill(`#374d94`);
	await expect(page.getByRole(`listitem`).filter({ hasText: `navy/base` }).first()).toBeVisible();
	await page.getByRole(`link`, { name: `Settings` }).click();
	await expect(page.getByRole(`heading`, { name: /^Settings/ })).toBeVisible();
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
