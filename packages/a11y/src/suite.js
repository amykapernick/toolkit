// Registers every check as a Playwright test
import { chromium, expect, test } from '@playwright/test';
import pa11y from 'pa11y';
import puppeteer from 'puppeteer';
import { newPage } from './auth.js';
import install from './browser.js';
import { expectNoAxeViolations, expectNoIssues, gotoPage, isErrorPage, note } from './checks.js';
import { hideText, measureContrast, thresholds } from './contrast.js';
import { clipFor, measureIndicator } from './focus.js';
import { loadPages, normalise } from './options.js';

// 1280 × 1024 at 200% and 400% zoom
const zooms = [
	{ zoom: `200%`, viewport: { width: 640, height: 512 } },
	{ zoom: `400%`, viewport: { width: 320, height: 256 } },
];

// The text spacing bookmarklet from the 1.4.12 Understanding doc
const textSpacing = `
	* { line-height: 1.5 !important; letter-spacing: 0.12em !important; word-spacing: 0.16em !important; }
	p { margin-bottom: 2em !important; }
`;

const shotOptions = { fullPage: true, animations: `disabled`, caret: `hide` };
const format = (value) => `${value.toFixed(2)}:1`;

/** axe's A to AAA rules, as the page loads and with menus and disclosures open */
const axeChecks = (pages, options) => {
	const { level, exclude } = options;

	for (const path of pages) {
		test.describe(path, () => {
			test(`axe: WCAG 2.2 AAA`, async ({ page }, testInfo) => {
				await gotoPage(page, path);
				await expectNoAxeViolations(page, testInfo, { level, exclude });
			});

			test(`axe: WCAG 2.2 AAA, with menus and disclosures open`, async ({ page }, testInfo) => {
				await gotoPage(page, path);
				await install(page);

				const toggle = page.locator(options.navToggle);

				if (await toggle.count() && await toggle.first().isVisible()) await toggle.first().click();
				await page.evaluate(() => window.__a11y.expandAll());

				await expectNoAxeViolations(page, testInfo, { label: `axe-expanded`, level, exclude });
			});

			test(`axe: best practices`, async ({ page }, testInfo) => {
				await gotoPage(page, path);
				await expectNoAxeViolations(page, testInfo, { tags: [`best-practice`], label: `axe-best-practice`, exclude });
			});
		});
	}
};

/** pa11y with axe and HTML_CodeSniffer, a second opinion on axe */
const pa11yChecks = (pages, options) => {
	const { exclude } = options;

	const { pa11y: pa11yOptions } = options;

	for (const path of pages) {
		test(`${path} pa11y: ${pa11yOptions.standard} (${pa11yOptions.runners.join(` + `)})`, async ({ baseURL }, testInfo) => {
			const { viewport, deviceScaleFactor = 1, isMobile = false } = testInfo.project.use;

			test.setTimeout(pa11yOptions.timeout + 30_000);

			// Playwright's Chromium, so pa11y needs no browser of its own. --no-sandbox matches how
			// Playwright launches it (Ubuntu's AppArmor blocks Chrome's sandbox for unregistered binaries).
			const browser = await puppeteer.launch({ executablePath: chromium.executablePath(), args: [`--no-sandbox`] });
			let results;

			try {
				results = await pa11y(new URL(path, baseURL).href, {
					...pa11yOptions,
					browser,
					page: await newPage(browser),
					viewport: { ...viewport, deviceScaleFactor, isMobile },
					// The dev toolbar isn't part of the site
					hideElements: [`head`, `astro-dev-toolbar`, ...exclude].join(`, `),
				});
			}
			finally {
				await browser.close();
			}

			await testInfo.attach(`pa11y.json`, { body: JSON.stringify(results.issues, null, `\t`), contentType: `application/json` });

			// axe's "couldn't tell" results come through as errors. The axe checks note them, and contrast is measured
			const byType = Map.groupBy(results.issues, ({ type, runnerExtras }) => (runnerExtras?.needsFurtherReview ? `review` : type));

			for (const type of [`review`, `warning`, `notice`]) {
				const issues = byType.get(type) ?? [];

				if (issues.length) {
					const codes = [...new Set(issues.map(({ code }) => code))];

					note(testInfo, `pa11y: ${issues.length} ${type}${issues.length === 1 ? `` : `s`} (${codes.length} kinds); see pa11y.json`);
				}
			}

			// HTML_CodeSniffer can't see a background made of gradients or images (the blobs behind text), so it
			// reports a ratio of NaN:1. the contrast checks measure those against the rendered pixels instead, so
			// only those are skipped here; a contrast failure htmlcs did manage to measure still fails.
			const unmeasurable = ({ runner, code, message }) => runner === `htmlcs`
				&& /\.1_4_6\.G1[78]\.Fail$/.test(code)
				&& /contrast ratio of NaN:1/.test(message);
			const { skipped = [], errors = [] } = Object.groupBy(byType.get(`error`) ?? [], (issue) => (unmeasurable(issue) ? `skipped` : `errors`));

			if (skipped.length) {
				note(testInfo, `pa11y: ${skipped.length} htmlcs contrast check${skipped.length === 1 ? `` : `s`} couldn't measure the background (NaN:1); covered by the contrast checks`);
			}

			await expectNoIssues(testInfo, `pa11y errors`, errors.map(({ code, message, selector, runner }) => ({
				target: selector || `(page)`,
				message: `[${runner}] ${message}\n        ${code}`,
			})));
		});
	}
};

/** AAA criteria axe doesn't test */
const criteriaChecks = (pages, options) => {
	const { level } = options;
	const aaa = { fails: level === `AAA` };

	for (const path of pages) {
		test.describe(path, () => {
			test.beforeEach(async ({ page }) => {
				await gotoPage(page, path);
				await install(page);
			});

			test(`2.5.5 Target Size (Enhanced): targets are at least 44 × 44px`, async ({ page }, testInfo) => {
				await expectNoIssues(testInfo, `Targets smaller than 44 × 44px`, await page.evaluate(() => window.__a11y.targetSize()), aaa);
			});

			test(`2.4.9 Link Purpose (Link Only): link text makes sense on its own`, async ({ page }, testInfo) => {
				await expectNoIssues(testInfo, `Unclear link text`, await page.evaluate(() => window.__a11y.linkPurpose()), aaa);
			});

			test(`3.2.5 Change on Request: links warn before opening a new window`, async ({ page }, testInfo) => {
				await expectNoIssues(testInfo, `Links that open new windows`, await page.evaluate(() => window.__a11y.newWindowWarnings()), aaa);
			});

			test(`2.4.10 Section Headings: headings start at h1 and don't skip levels`, async ({ page }, testInfo) => {
				const { issues, h1s } = await page.evaluate(() => window.__a11y.headings());

				if (h1s > 1) note(testInfo, `${h1s} level 1 headings; check each one is a top-level heading for the page`);

				await expectNoIssues(testInfo, `Heading structure`, issues, aaa);
			});

			test(`1.4.8 Visual Presentation: line height, spacing, line length, alignment`, async ({ page }, testInfo) => {
				await expectNoIssues(testInfo, `Text presentation`, await page.evaluate(() => window.__a11y.visualPresentation()), aaa);
			});

			test(`3.1.4 Abbreviations and 3.1.5 Reading Level (manual review)`, async ({ page }, testInfo) => {
				const abbreviations = await page.evaluate(() => window.__a11y.abbreviations());
				const reading = await page.evaluate(() => window.__a11y.readingLevel());

				if (abbreviations.length) {
					note(testInfo, `3.1.4: no expansion (<abbr title> or "Full Name (ABBR)") for ${abbreviations.join(`, `)}`);
				}

				// 3.1.5 asks for lower secondary level (about grade 9), or a simpler version alongside
				if (reading && reading.grade > 9) {
					note(testInfo, `3.1.5: main content reads at about grade ${reading.grade} (${reading.words} words); AAA asks for grade 9 or a simpler summary`);
				}

				await testInfo.attach(`language.json`, { body: JSON.stringify({ abbreviations, reading }, null, `\t`), contentType: `application/json` });
			});
		});
	}
};

/** Tab through like a keyboard user: 2.1.1, 2.1.2, 2.1.3, 2.4.7, 2.4.11, 2.4.12, 2.4.13 */
const keyboardChecks = (pages, options) => {
	const { level } = options;
	const aaa = { fails: level === `AAA` };

	for (const path of pages) {
		test(`${path} keyboard: reach everything, see focus, never get stuck`, async ({ page }, testInfo) => {
			await gotoPage(page, path);
			await install(page);

			const tabbables = await page.evaluate(() => window.__a11y.tabbables());

			test.skip(!tabbables.length, `nothing focusable on the page`);
			test.setTimeout(30_000 + tabbables.length * 1_000);

			const scale = await page.evaluate(() => window.devicePixelRatio);
			const size = await page.evaluate(() => ({ width: document.documentElement.scrollWidth, height: document.documentElement.scrollHeight }));
			const baseline = await page.screenshot(shotOptions);
			const issues = [];
			const aaaIssues = [];
			const visited = [];
			let previous = null;

			for (let step = 0; step < tabbables.length + 3; step++) {
				await page.keyboard.press(`Tab`);
				// Let the browser finish scrolling the focused element into view
				await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));

				const focus = await page.evaluate(() => window.__a11y.focused());

				// Focus left the page (it's on the browser UI); that's the end of the tab order
				if (!focus) {
					if (visited.length) break;
					continue;
				}

				const key = focus.index ?? focus.description;

				if (key === previous) {
					issues.push({ target: focus.description, message: `focus stays here when pressing Tab (2.1.2 keyboard trap)` });
					break;
				}

				if (visited.includes(key)) {
					// Back at the start without leaving the page means focus is cycling inside the page
					if (key !== visited[0]) issues.push({ target: focus.description, message: `focus came back here before reaching the end of the page (2.1.2)` });
					break;
				}

				visited.push(key);
				previous = key;

				if (focus.offscreen) {
					issues.push({ target: focus.description, message: `has focus but is off screen (2.4.7, 2.4.11)` });
					continue;
				}

				if (focus.covering.length) {
					aaaIssues.push({ target: focus.description, message: `partly covered by ${focus.covering.join(`, `)} while focused (2.4.12)` });
				}
				else if (focus.partlyOffscreen) {
					aaaIssues.push({ target: focus.description, message: `partly outside the viewport while focused (2.4.12)` });
				}

				if (!focus.box.width || !focus.box.height) continue;

				const clip = clipFor(focus.box, size);
				const focused = await page.screenshot({ ...shotOptions, clip });
				const { changed, contrasting, required } = measureIndicator({ baseline, focused, clip, box: focus.box, scale });

				if (!changed) {
					issues.push({ target: focus.description, message: `no visible change when focused (2.4.7 Focus Visible)` });
				}
				else if (contrasting < required) {
					aaaIssues.push({
						target: focus.description,
						message: `focus indicator changes ${Math.round(contrasting)}px² at 3:1 contrast (${Math.round(changed)}px² in total); 2.4.13 needs ${Math.round(required)}px², a 2px outline's worth`,
					});
				}
			}

			const missed = tabbables.filter((_, i) => !visited.includes(String(i)));

			for (const description of missed) {
				issues.push({ target: description, message: `never received focus from Tab (2.1.1, 2.1.3)` });
			}

			await testInfo.attach(`tab-order.json`, { body: JSON.stringify({ tabbables, visited }, null, `\t`), contentType: `application/json` });
			await expectNoIssues(testInfo, `Focus appearance and obscured focus`, aaaIssues, aaa);
			await expectNoIssues(testInfo, `Keyboard and focus`, issues);
		});
	}
};

/** Zoom, text spacing and motion: 1.4.4, 1.4.10, 1.4.12, 2.2.2, 2.3.3 */
const responsiveChecks = (pages, options) => {
	const { level } = options;
	const aaa = { fails: level === `AAA` };

	for (const path of pages) {
		test.describe(path, () => {
			for (const { zoom, viewport } of zooms) {
				test(`1.4.10 Reflow: no sideways scrolling at ${zoom} zoom (${viewport.width}px)`, async ({ page }, testInfo) => {
					test.skip(testInfo.project.name !== `desktop`, `zoom levels are relative to the desktop screen`);

					await page.setViewportSize(viewport);
					await gotoPage(page, path);
					await install(page);

					await expectNoIssues(testInfo, `Content wider than ${viewport.width}px`, await page.evaluate(() => window.__a11y.overflow()));
				});
			}

			test(`1.4.12 Text Spacing: no text is cut off with increased spacing`, async ({ page }, testInfo) => {
				await gotoPage(page, path);
				await page.addStyleTag({ content: textSpacing });
				await install(page);

				const issues = [
					...await page.evaluate(() => window.__a11y.clippedText()),
					...await page.evaluate(() => window.__a11y.overflow()),
				];

				await expectNoIssues(testInfo, `Text cut off by increased spacing`, issues);
			});

			test(`2.2.2 Pause, Stop, Hide: nothing moves forever`, async ({ page }, testInfo) => {
				await gotoPage(page, path);
				await install(page);

				await expectNoIssues(testInfo, `Endless motion`, await page.evaluate(() => window.__a11y.animations({ reducedMotion: false })));
			});

			test(`2.3.3 Animation from Interactions: reduced motion stops movement`, async ({ page }, testInfo) => {
				await page.emulateMedia({ reducedMotion: `reduce` });
				await gotoPage(page, path);
				await install(page);

				const issues = await page.evaluate(() => window.__a11y.animations({ reducedMotion: true }));
				const targets = await page.evaluate(() => window.__a11y.hoverTargets());

				// Hover and focus each control, catching transitions they trigger
				for (let i = 0; i < targets; i++) {
					const target = page.locator(`[data-a11y-hover="${i}"]`);

					await target.hover({ force: true, timeout: 2_000 }).catch(() => {});
					await target.focus({ timeout: 2_000 }).catch(() => {});
					issues.push(...await page.evaluate(() => window.__a11y.animations({ reducedMotion: true })));
				}

				const unique = [...new Map(issues.map((issue) => [`${issue.target}${issue.message}`, issue])).values()];

				await expectNoIssues(testInfo, `Motion with prefers-reduced-motion: reduce`, unique, aaa);
			});
		});
	}
};

/** 1.4.3 and 1.4.6, measured from pixels, so over gradients and images too */
const contrastChecks = (pages, options) => {
	const { level } = options;
	const aaa = { fails: level === `AAA` };

	for (const path of pages) {
		test(`${path} 1.4.6 Contrast (Enhanced): text over its real background`, async ({ page }, testInfo) => {
			await gotoPage(page, path);
			await install(page);

			const targets = await page.evaluate(() => window.__a11y.contrastTargets());
			const scale = await page.evaluate(() => window.devicePixelRatio);

			await page.addStyleTag({ content: hideText });

			const background = await page.screenshot({ fullPage: true, animations: `disabled`, caret: `hide` });
			const results = measureContrast({ background, targets, scale });
			const issues = [];
			const aaaIssues = [];

			for (const result of results) {
				if (!result.measured || result.low >= result.required) continue;

				const aa = thresholds.aa[result.large ? `large` : `normal`];
				const { colors } = result;
				const painted = await page.evaluate((point) => window.__a11y.paintedAt(point), result.lowPoint);
				const message = `text ${colors.text}: ${format(result.low)} at its worst, on ${colors.low}`
					+ ` (${Math.round(result.failingShare * 100)}% of the background is under ${format(result.required)}; median ${format(result.median)} on ${colors.median})`
					+ `${result.large ? `, large text` : ``}; needs ${format(result.required)}`
					+ `${result.low < aa ? `, and fails AA ${format(aa)} too` : ``}`
					+ `\n        failing background colours: ${colors.failing.map(({ color, ratio }) => `${color} (${format(ratio)})`).join(`, `)}`
					+ `\n        at ${Math.round(result.lowPoint.x)}, ${Math.round(result.lowPoint.y)}px: ${painted}`;

				// A shadow or outline may be what makes it readable, which this can't measure
				if (result.review.length) {
					note(testInfo, `${result.description}: ${message}, but it has ${result.review.join(` and `)}; check by eye`);
					continue;
				}

				(result.low < aa ? issues : aaaIssues).push({ target: result.description, message });
			}

			await testInfo.attach(`contrast.json`, {
				// Glyph boxes are bulky and only needed for the measurement
				body: JSON.stringify(results, (key, value) => (key === `rects` ? undefined : value), `\t`),
				contentType: `application/json`,
			});
			await expectNoIssues(testInfo, `Text contrast (AAA)`, aaaIssues, aaa);
			await expectNoIssues(testInfo, `Text contrast (AA)`, issues);
		});
	}
};

/** Labels and errors: 3.3.1, 3.3.2, 3.3.3, 3.3.6 */
const formChecks = (pages, options) => {
	const { level, exclude } = options;

	for (const path of pages) {
		test.describe(`${path} forms`, () => {
			test.beforeEach(async ({ page }) => {
				await gotoPage(page, path);
				test.skip(!await page.locator(`form`).count(), `no forms on this page`);
			});

			test(`3.3.2 Labels: every field has a visible label`, async ({ page }, testInfo) => {
				const issues = await page.locator(`form`).evaluateAll((forms) => forms.flatMap((form) => [...form.elements]
					.filter((el) => /^(INPUT|SELECT|TEXTAREA)$/.test(el.tagName) && !/^(hidden|submit|button|reset|image)$/.test(el.type))
					// Fields nobody can see or reach (a display: none honeypot, label and all) don't need a label.
					// A hidden native checkbox behind a custom one is still checked, through its visible label
					.filter((el) => el.checkVisibility() || [...el.labels ?? []].some((label) => label.checkVisibility()))
					.filter((el) => {
						const labelled = [...el.labels ?? []];
						const ids = el.getAttribute(`aria-labelledby`)?.split(/\s+/) ?? [];

						labelled.push(...ids.map((id) => document.getElementById(id)).filter(Boolean));

						return !labelled.some((label) => label.checkVisibility() && label.innerText.trim() && label.getBoundingClientRect().width > 1);
					})
					.map((el) => ({
						target: `${el.tagName.toLowerCase()}[name="${el.name}"]`,
						message: el.placeholder ? `only labelled by its placeholder "${el.placeholder}"` : `has no visible label`,
					}))));

				await expectNoIssues(testInfo, `Fields without visible labels`, issues);
			});

			test(`3.3.1 / 3.3.3 / 3.3.6 Errors: an empty submission is caught and focus goes to the problem`, async ({ page }, testInfo) => {
				const form = page.locator(`form`).first();
				const submit = form.locator(`button[type="submit"], button:not([type]), input[type="submit"]`).first();

				test.skip(!await submit.count(), `form has no submit button`);
				test.skip(!await form.locator(`[required], [aria-required="true"]`).count(), `form has no required fields`);

				const url = page.url();

				await submit.focus();
				await page.keyboard.press(`Enter`);
				// Give a scripted validator a moment; native validation is synchronous
				await page.waitForTimeout(250);

				expect(page.url(), `an empty form was submitted`).toBe(url);

				const focus = await page.evaluate(() => {
					const el = document.activeElement;
					const described = (el.getAttribute(`aria-describedby`) ?? ``).split(/\s+/).map((id) => document.getElementById(id)?.innerText.trim()).filter(Boolean);
					const errormessage = el.getAttribute(`aria-errormessage`);

					return {
						tag: el.tagName,
						name: el.name,
						invalid: el.matches(`:invalid`) || el.getAttribute(`aria-invalid`) === `true`,
						// Native validation shows the browser's own message; a scripted one must expose its text
						message: el.validationMessage || described.join(` `) || (errormessage && document.getElementById(errormessage)?.innerText.trim()) || ``,
					};
				});

				expect(focus.invalid, `focus went to ${focus.tag.toLowerCase()} "${focus.name}", not an invalid field`).toBe(true);
				expect(focus.message, `the invalid field has no error message`).not.toBe(``);

				await expectNoAxeViolations(page, testInfo, { label: `axe-form-errors`, level, exclude });
			});

			test(`3.3.3 Error Suggestion: a badly formatted email address is caught`, async ({ page }) => {
				const email = page.locator(`form input[type="email"]`).first();

				test.skip(!await email.count(), `form has no email field`);

				await email.fill(`not-an-email`);

				expect(await email.evaluate((el) => el.matches(`:invalid`) && el.validationMessage.length > 0)).toBe(true);
			});
		});
	}
};

/** Across the whole site: 2.4.2, 3.1.1, 3.2.3, 3.2.4 */
const siteChecks = (pages) => {
	test.describe(`site`, () => {
		// In one worker, so the pages are only read once, but each check still runs if another fails
		test.describe.configure({ mode: `default` });

		/** Every page's title, language and navigation landmarks */
		let site;

		test.beforeAll(async ({ browser }) => {
			test.setTimeout(30_000 + pages.length * 5_000);

			const page = await browser.newPage();

			site = [];

			for (const path of pages) {
				await page.goto(path, { waitUntil: `domcontentloaded` });

				site.push({
					path,
					...await page.evaluate(() => ({
						title: document.title.trim(),
						lang: document.documentElement.lang,
						navs: [...document.querySelectorAll(`nav, [role="navigation"]`)].map((nav) => ({
							label: nav.getAttribute(`aria-label`) || document.getElementById(nav.getAttribute(`aria-labelledby`))?.innerText.trim() || `(unlabelled)`,
							links: [...nav.querySelectorAll(`a[href]`)].map((a) => ({
								name: (a.getAttribute(`aria-label`) || a.innerText).trim().replace(/\s+/g, ` `),
								// Same-site links by path (so BASE_URL doesn't matter), others by full URL
								href: ((url) => (url.origin === location.origin ? url.pathname : url.origin + url.pathname).replace(/(.)\/$/, `$1`))(new URL(a.href)),
								rel: a.rel,
							})),
						})),
					})),
				});
			}

			await page.close();
		});

		test(`2.4.2 Page Titled: every page has a unique title`, async ({}, testInfo) => {
			const issues = [];
			const byTitle = Map.groupBy(site.filter(({ path }) => !isErrorPage(path)), ({ title }) => title);

			for (const [title, matches] of byTitle) {
				if (!title) issues.push(`no <title>: ${matches.map(({ path }) => path).join(`, `)}`);
				else if (matches.length > 1) issues.push(`"${title}" is the title of ${matches.map(({ path }) => path).join(`, `)}`);
			}

			await expectNoIssues(testInfo, `Page titles`, issues);
		});

		test(`3.1.1 Language of Page: every page declares its language`, async ({}, testInfo) => {
			await expectNoIssues(testInfo, `Pages without a lang`, site.filter(({ lang }) => !lang).map(({ path }) => path));
		});

		test(`3.2.3 Consistent Navigation: shared navigation is in the same order on every page`, async ({}, testInfo) => {
			const issues = [];
			const labels = new Set(site.flatMap(({ navs }) => navs.map(({ label }) => label)));

			for (const label of labels) {
				const withNav = site.filter(({ navs }) => navs.some((nav) => nav.label === label));

				// Navigation on only a few pages (e.g. pagination) isn't site-wide navigation
				if (withNav.length < site.length / 2) continue;

				const signature = ({ navs }) => JSON.stringify(navs.find((nav) => nav.label === label).links);
				const counts = Map.groupBy(withNav, signature);
				const [expected] = [...counts.entries()].sort((a, b) => b[1].length - a[1].length)[0];

				for (const entry of withNav) {
					if (signature(entry) !== expected) {
						issues.push({ target: `${entry.path} nav "${label}"`, message: `links differ from most pages:\n        expected ${expected}\n        found    ${signature(entry)}` });
					}
				}

				for (const { path } of site.filter((entry) => !withNav.includes(entry) && !isErrorPage(entry.path))) {
					issues.push({ target: path, message: `missing nav "${label}", which ${withNav.length} other pages have` });
				}
			}

			await expectNoIssues(testInfo, `Inconsistent navigation`, issues);
		});

		test(`3.2.4 Consistent Identification: a nav link keeps its name on every page`, async ({}, testInfo) => {
			const names = new Map();

			for (const { navs } of site) {
				for (const { label, links } of navs) {
					for (const { name, href, rel } of links) {
						// Relative links (pagination's next/prev) point somewhere different on each page, so their
						// function is the rel, not the destination: "Next" and "2" can share an href but aren't the same component
						const relative = rel.split(` `).find((value) => [`next`, `prev`].includes(value));
						const key = relative ? `nav "${label}" → rel=${relative}` : `nav "${label}" → ${href}`;

						if (!names.has(key)) names.set(key, new Set());
						names.get(key).add(name);
					}
				}
			}

			const issues = [...names]
				.filter(([, set]) => set.size > 1)
				.map(([key, set]) => ({ target: key, message: `named ${[...set].map((name) => `"${name}"`).join(`, `)} on different pages` }));

			await expectNoIssues(testInfo, `Inconsistently named navigation links`, issues);
		});
	});
};

const groups = {
	axe: axeChecks,
	pa11y: pa11yChecks,
	criteria: criteriaChecks,
	keyboard: keyboardChecks,
	responsive: responsiveChecks,
	contrast: contrastChecks,
	forms: formChecks,
	site: siteChecks,
};

/** Registers the checks: `await a11ySuite(options)` in a spec file, with the options given to a11yConfig */
export const a11ySuite = async (given = {}) => {
	const options = normalise(given);
	const pages = await loadPages(options);

	for (const [name, register] of Object.entries(groups)) {
		if (options.skip.includes(name)) continue;
		test.describe(name, () => register(pages, options));
	}
};
