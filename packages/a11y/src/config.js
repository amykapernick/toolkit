import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig, devices } from '@playwright/test';
import { credentials } from './auth.js';
import { normalise } from './options.js';

/** Screen sizes every page is tested at */
export const screens = {
	mobile: { ...devices[`Pixel 7`] },
	tablet: { ...devices[`Desktop Chrome`], viewport: { width: 820, height: 1180 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true },
	desktop: { ...devices[`Desktop Chrome`], viewport: { width: 1280, height: 800 } },
	ultrawide: { ...devices[`Desktop Chrome`], viewport: { width: 2560, height: 1080 } },
};

const here = (file) => fileURLToPath(new URL(file, import.meta.url));

/**
 * Playwright config for a11ySuite. Tests BASE_URL if it's set (a preview or the live site), otherwise
 * the local site, starting it with `command` if it isn't running.
 * @param {import('./options.js').Options} given
 */
export const a11yConfig = (given = {}) => {
	const options = normalise(given);
	const results = (path) => join(options.root, `tests`, path);

	return defineConfig({
		testDir: join(options.root, `tests`),
		testMatch: `a11y.spec.{js,mjs,ts}`,
		outputDir: results(`results`),
		globalSetup: here(`./global-setup.js`),
		metadata: { a11y: options },
		fullyParallel: true,
		forbidOnly: Boolean(process.env.CI),
		// These checks are deterministic; a retry only hides a real failure
		retries: 0,
		// One at a time locally: browsers at four screen sizes can overpower a laptop
		workers: process.env.CI ? 2 : 1,
		timeout: 60_000,
		reporter: [
			[process.env.CI ? `github` : `list`],
			[here(`./reporter.js`)],
			[`html`, { outputFolder: results(`report`), open: `never` }],
			[`json`, { outputFile: results(`results/a11y.json`) }],
		],
		use: {
			baseURL: options.baseURL,
			// So axe can be added to pages with a Content-Security-Policy
			bypassCSP: true,
			httpCredentials: credentials(),
			// A trace has the requests' headers, so the password too, and reports can be public
			trace: credentials() ? `off` : `retain-on-failure`,
			screenshot: `only-on-failure`,
		},
		projects: Object.entries(screens).map(([name, use]) => ({
			name,
			use,
			// Checks across the whole site don't depend on the screen
			grepInvert: name === `desktop` ? undefined : / site site |a11y\.spec\.\w+ site /,
		})),
		webServer: process.env.BASE_URL || !options.command
			? undefined
			: { command: options.command, cwd: options.root, url: options.baseURL, reuseExistingServer: !process.env.CI, timeout: 60_000 },
	});
};
