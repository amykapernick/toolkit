import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { selectPages } from './site.js';

/**
 * @typedef {object} Options
 * @property {string} [root] the project's folder (default: where the command runs)
 * @property {string} [command] what starts the site, if it isn't already running
 * @property {number} [port] the port it runs on (default 4321)
 * @property {'AAA' | 'AA'} [level] what fails (default AA, which still reports AAA problems). Choose for each project
 * @property {string[]} [pages] paths to test, instead of crawling the site
 * @property {{ pattern: string, min?: number }[]} [samples] groups of similar pages to test a few of,
 * as regular expressions: `{ pattern: '^/blog/[^/]+/?$' }`
 * @property {string} [navToggle] the button that opens the main menu
 * @property {string[]} [exclude] selectors that aren't yours to fix, like a third-party embed
 * @property {string[]} [skip] groups to leave out: axe, pa11y, criteria, keyboard, responsive, contrast, forms, site
 * @property {object} [pa11y] extra pa11y options. `ignore` is added to the defaults
 */

export const pa11yDefaults = {
	standard: `WCAG2AAA`,
	runners: [`axe`, `htmlcs`],
	includeNotices: true,
	includeWarnings: true,
	timeout: 30_000,
	ignore: [
		// "Check the contrast over this background by hand": the contrast checks measure it
		`WCAG2AAA.Principle1.Guideline1_4.1_4_6.G18.Abs`,
		`WCAG2AAA.Principle1.Guideline1_4.1_4_6.G17.Abs`,
		`WCAG2AAA.Principle2.Guideline2_4.2_4_9.H30`,
		`WCAG2AAA.Principle3.Guideline3_2.3_2_1.G107`,
	],
};

/** @param {Options} options */
export const normalise = ({ root = process.cwd(), port = 4321, level = `AA`, samples = [], exclude = [], skip = [], navToggle = `nav button[aria-expanded]`, pa11y = {}, ...rest } = {}) => ({
	...rest,
	root,
	port,
	level,
	samples,
	exclude,
	skip,
	navToggle,
	baseURL: process.env.BASE_URL || `http://localhost:${port}`,
	cacheFile: join(root, `tests/results/pages.json`),
	pa11y: {
		...pa11yDefaults,
		...(level === `AA` && { standard: `WCAG2AA` }),
		...pa11y,
		ignore: [...pa11yDefaults.ignore, ...pa11y.ignore ?? []],
	},
});

/** A saved page list only applies to a run with the same page options */
export const cacheKey = ({ baseURL, pages, samples }) =>
	JSON.stringify([baseURL, pages, samples, process.env.PAGES, process.env.ALL_PAGES]);

/**
 * The pages global setup found, so each worker doesn't crawl the site again. Crawls here when there's
 * no saved list, as with `playwright test --list`
 */
export const loadPages = async (options) => {
	if (existsSync(options.cacheFile)) {
		const cached = JSON.parse(readFileSync(options.cacheFile, `utf8`));

		if (cached.key === cacheKey(options)) return cached.pages;
	}

	return (await selectPages(options)).pages;
};
