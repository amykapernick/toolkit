import { expect, test } from '@playwright/test';
import { components } from '@amykapernick/tokens';
import { problems, smallTargets } from './axe';

const story = (framework: string, name: string) => `http://localhost:4398/${framework === `Svelte` ? `svelte/` : ``}iframe.html?id=components-${name}&globals=a11y.manual:!true`;

for (const part of Object.keys(components)) {
	test(`editor: ${part} passes axe and fits a phone`, async ({ page }) => {
		await page.goto(`/editor/#components-${part}`);
		await expect(page.getByRole(`heading`, { level: 2, name: part, exact: true })).toBeVisible();
		expect(await problems(page)).toEqual([]);
		expect(await smallTargets(page)).toEqual([]);
		await page.setViewportSize({ width: 375, height: 800 });
		expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
	});
}

test(`editor: lists keep their bullets and checkboxes their size`, async ({ page }) => {
	await page.goto(`/editor/#components-content`);
	expect(await page.locator(`.editor_samples ul`).first().evaluate((list) => getComputedStyle(list).listStyleType)).toBe(`disc`);
	await page.goto(`/editor/#components-field`);
	expect((await page.locator(`.editor_samples [type=checkbox]`).first().boundingBox())!.width).toBeLessThan(30);
});

test(`editor: views are a segmented control`, async ({ page }) => {
	await page.goto(`/editor/`);
	const views = page.locator(`.editor_bar .tk-segmented_options`);
	await expect(views.getByRole(`link`)).toHaveCount(4);
	await views.getByRole(`link`, { name: `Palette` }).click();
	await expect(views.getByRole(`link`, { name: `Palette` })).toHaveAttribute(`aria-current`, `page`);
});

test(`skip link shows on focus and moves to the content`, async ({ page }) => {
	await page.goto(`/`);
	await page.keyboard.press(`Tab`);
	const skip = page.getByRole(`link`, { name: `Skip to content` });
	await expect(skip).toBeFocused();
	await expect(skip).toBeInViewport();
	await skip.press(`Enter`);
	await expect(page).toHaveURL(/#main$/);
});

test(`site header: links are in a row, or behind a button on a phone`, async ({ page }) => {
	await page.goto(`/components/`);
	const nav = page.getByRole(`navigation`, { name: `Main` });
	await expect(nav.getByRole(`link`, { name: `Components` })).toHaveAttribute(`aria-current`, `page`);
	await expect(page.getByRole(`button`, { name: `Menu` })).toBeHidden();
	await page.setViewportSize({ width: 375, height: 800 });
	await expect(nav).toBeHidden();
	await page.getByRole(`button`, { name: `Menu` }).click();
	await expect(nav).toBeVisible();
	await page.keyboard.press(`Escape`);
	await expect(nav).toBeHidden();
	await expect(page.getByRole(`button`, { name: `Menu` })).toBeFocused();
});

for (const framework of [`React`, `Svelte`]) {
	test.describe(framework, () => {
		test(`menu opens next to its button and closes after a choice`, async ({ page }) => {
			await page.goto(story(framework, `menu--default`));
			const button = page.getByRole(`button`, { name: `More` });
			await button.press(`Enter`);
			const edit = page.getByRole(`button`, { name: `Edit` });
			await expect(edit).toBeVisible();
			const [above, below] = [(await button.boundingBox())!, (await edit.boundingBox())!];
			expect(Math.abs(below.y - (above.y + above.height))).toBeLessThan(40);
			await edit.click();
			await expect(edit).toBeHidden();
		});

		test(`table sorts both ways`, async ({ page }) => {
			await page.goto(story(framework, `table--default`));
			const cost = page.getByRole(`columnheader`, { name: `Cost` });
			const first = page.getByRole(`rowheader`).first();
			await cost.getByRole(`button`).click();
			await expect(cost).toHaveAttribute(`aria-sort`, `ascending`);
			await expect(first).toHaveText(`PLA`);
			await cost.getByRole(`button`).click();
			await expect(cost).toHaveAttribute(`aria-sort`, `descending`);
			await expect(first).toHaveText(`PETG`);
		});

		test(`error summary takes focus`, async ({ page }) => {
			await page.goto(story(framework, `errorsummary--default`));
			await expect(page.getByRole(`region`, { name: `There’s a problem` })).toBeFocused();
		});

		test(`choice pills choose one, or several`, async ({ page }) => {
			await page.goto(story(framework, `choicepills--default`));
			await page.getByText(`Alex`).click();
			await page.getByText(`Sam`).click();
			await expect(page.getByRole(`radio`, { checked: true })).toHaveCount(1);
			await page.goto(story(framework, `choicepills--several`));
			await page.getByText(`Alex`).click();
			await page.getByText(`Sam`).click();
			await expect(page.getByRole(`checkbox`, { checked: true })).toHaveCount(2);
		});

		test(`slider and its number stay the same`, async ({ page }) => {
			await page.goto(story(framework, `slider--default`));
			await page.getByRole(`spinbutton`).fill(`30`);
			await expect(page.getByRole(`slider`)).toHaveValue(`30`);
			await page.getByRole(`slider`).press(`ArrowRight`);
			await expect(page.getByRole(`spinbutton`)).toHaveValue(`31`);
		});

		test(`switch changes by keyboard`, async ({ page }) => {
			await page.goto(story(framework, `switch--default`));
			await page.getByRole(`switch`).press(`Space`);
			await expect(page.getByRole(`switch`)).toBeChecked();
		});

		test(`search shortcut moves to it`, async ({ page }) => {
			await page.goto(story(framework, `searchfield--results`));
			await expect(page.getByRole(`link`, { name: /Gift list/ })).toBeVisible();
			await page.keyboard.press(`Control+k`);
			await expect(page.getByRole(`searchbox`)).toBeFocused();
		});

		test(`file field previews an image`, async ({ page }) => {
			await page.goto(story(framework, `filefield--default`));
			await page.locator(`[type=file]`).setInputFiles(`docs/src/assets/hills.jpg`);
			await expect(page.getByText(`hills.jpg`)).toBeVisible();
			expect(await page.locator(`.tk-file_chosen img`).evaluate((image: HTMLImageElement) => image.decode().then(() => image.naturalWidth))).toBeGreaterThan(0);
		});

		test(`busy button can be focused`, async ({ page }) => {
			await page.goto(story(framework, `button--busy`));
			await page.getByRole(`button`).focus();
			await expect(page.getByRole(`button`)).toBeFocused();
			await expect(page.getByRole(`button`)).toHaveAttribute(`aria-disabled`, `true`);
		});

		test(`hover card holds links and Escape hides it`, async ({ page }) => {
			await page.goto(story(framework, `hovercard--default`));
			await page.getByRole(`link`, { name: `Alex Lee` }).focus();
			await page.keyboard.press(`Tab`);
			await expect(page.getByRole(`link`, { name: `See their reply` })).toBeFocused();
			await page.keyboard.press(`Escape`);
			await expect(page.getByRole(`link`, { name: `See their reply` })).toBeHidden();
		});

		for (const [name, title] of [[`drawer`, `Filters`], [`confirmdialog`, `Delete gift?`]]) {
			test(`${name} closes with Escape and returns focus`, async ({ page }) => {
				await page.goto(story(framework, `${name}--default`));
				const opener = page.getByRole(`button`, { name: `Open it` });
				await opener.click();
				await expect(page.getByRole(`dialog`, { name: title })).toBeVisible();
				await page.keyboard.press(`Escape`);
				await expect(page.getByRole(`dialog`, { name: title })).toBeHidden();
				await expect(opener).toBeFocused();
			});
		}
	});
}
