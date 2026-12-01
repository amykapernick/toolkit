import { chromium } from '@playwright/test';
import pa11y from 'pa11y';
import puppeteer from 'puppeteer';
import { newPage, siteFetch } from './auth.js';
import { pa11yDefaults } from './options.js';

/**
 * @typedef {{ component: string, name: string, look: string, url: string, root?: string }} Target one thing to test
 * @typedef {{ type: 'error' | 'review', code: string, message: string, selector: string, context: string, runner: string }} Issue
 */

const lookName = (look) => Object.values(look).join(` `);

/**
 * Each story in a built or running Storybook, on its own, in each look.
 * @param {{ url: string, name?: string, looks?: Record<string, string>[] }} storybook looks are its toolbar's values
 * @returns {Promise<Target[]>}
 */
export const storybookTargets = async ({ url, name = `Storybook`, looks = [{}] }) => {
	const base = url.endsWith(`/`) ? url : `${url}/`;
	const response = await siteFetch(new URL(`index.json`, base));
	if (!response.ok) throw new Error(`${base}index.json gave ${response.status}`);
	const { entries } = await response.json();
	return Object.values(entries).filter(({ type }) => type === `story`).flatMap((story) => looks.map((look) => {
		// The accessibility addon would run axe at the same time
		const globals = [...Object.entries(look), [`a11y.manual`, `!true`]].map((pair) => pair.join(`:`)).join(`;`);
		return {
			component: `${name}: ${story.title.split(`/`).at(-1)}`,
			name: story.name,
			look: lookName(look),
			url: new URL(`iframe.html?id=${story.id}&viewMode=story&globals=${globals}`, base).href,
			root: `#storybook-root`,
		};
	}));
};

/**
 * Components on pages of their own, from a list of { component, name, path, root }. Looks go in the address.
 * @param {{ url: string, list: string, name?: string, looks?: Record<string, string>[] }} examples
 * @returns {Promise<Target[]>}
 */
export const exampleTargets = async ({ url, list, name = `Examples`, looks = [{}] }) => {
	const response = await siteFetch(new URL(list, url));
	if (!response.ok) throw new Error(`${new URL(list, url)} gave ${response.status}`);
	return (await response.json()).flatMap((example) => looks.map((look) => {
		const address = new URL(example.path, url);
		address.search = new URLSearchParams(look);
		return { component: `${name}: ${example.component}`, name: example.name, look: lookName(look), url: address.href, root: example.root };
	}));
};

/** Whole pages. @returns {Target[]} */
export const pageTargets = ({ url, name = `Pages`, paths }) => paths.map((path) => ({ component: name, name: path, look: ``, url: new URL(path, url).href }));

/** A few things pa11y can't tell are for a person, not failures */
const toIssue = ({ type, code, message, selector, context, runner, runnerExtras }) => ({
	type: type === `error` && !runnerExtras?.needsFurtherReview && !/contrast ratio of NaN:1/.test(message) ? `error` : `review`,
	code,
	message,
	selector,
	context,
	runner,
});

/**
 * Tests targets with axe and HTML_CodeSniffer, one at a time in one browser.
 * @param {Target[]} targets
 * @param {{ level?: 'AA' | 'AAA', ignore?: string[], timeout?: number, onResult?: (result: object) => void }} [options]
 */
export const runPa11y = async (targets, { level = `AA`, ignore = [], timeout = 30_000, onResult = () => {} } = {}) => {
	// Playwright's Chromium, so there's only one to install. Ubuntu blocks the sandbox for browsers it doesn't know
	const browser = await puppeteer.launch({ executablePath: chromium.executablePath(), args: [`--no-sandbox`] });
	const results = [];
	try {
		for (const target of targets) {
			const result = { ...target, issues: [], failed: null };
			// Again if it couldn't be loaded, as a deployed site sometimes can't. Issues found are never retried
			for (let attempt = 0; attempt < 2; attempt++) {
				result.failed = null;
				const page = await newPage(browser);
				try {
					const { issues } = await pa11y(target.url, {
						browser,
						page,
						standard: `WCAG2${level}`,
						runners: [`axe`, `htmlcs`],
						includeWarnings: true,
						timeout,
						ignore: [...pa11yDefaults.ignore, ...ignore],
						...(target.root && {
							rootElement: target.root,
							actions: [`wait for element ${target.root} > * to be added`],
						}),
					});
					result.issues = issues.map(toIssue);
				}
				catch (error) {
					result.failed = error.message;
				}
				finally {
					await page.close();
				}
				if (!result.failed) break;
			}
			results.push(result);
			onResult(result);
		}
	}
	finally {
		await browser.close();
	}
	return results;
};
