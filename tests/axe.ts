import AxeBuilder from '@axe-core/playwright';
import type { Page } from '@playwright/test';

const TAGS = [`wcag2a`, `wcag2aa`, `wcag2aaa`, `wcag21a`, `wcag21aa`, `wcag22aa`];

/** WCAG 2.2 AA and AAA problems */
export const problems = async (page: Page) => {
	const { violations } = await new AxeBuilder({ page })
		// Named as well as tagged, so they can't quietly drop out (axe.spec.ts checks the AAA one)
		.options({ runOnly: TAGS, rules: { 'color-contrast-enhanced': { enabled: true }, 'identical-links-same-purpose': { enabled: true }, 'target-size': { enabled: true } } })
		.analyze();
	return violations.map(({ id, nodes }) => `${id}: ${nodes.map((node) => `${node.html} ${node.any[0]?.message ?? ``}`).join(`, `)}`);
};

/** Buttons, links and fields smaller than AAA's 44px target. Links in text are exempt */
export const smallTargets = (page: Page) => page.evaluate(() =>
	[...document.querySelectorAll<HTMLElement>(`button, select, a.tk-button, input:not(.sr-only), textarea, [role=tab], .tk-segmented label`)]
		// Pressing a checkbox or radio's label presses it, so the label is part of the target
		.map((node) => ((node as HTMLInputElement).type === `checkbox` || (node as HTMLInputElement).type === `radio` ? (node as HTMLInputElement).labels?.[0] ?? node : node))
		.filter((node) => node.checkVisibility() && (node.offsetHeight < 44 || node.offsetWidth < 24))
		.map((node) => `${node.outerHTML.slice(0, 90)} ${node.offsetWidth}x${node.offsetHeight}`));
