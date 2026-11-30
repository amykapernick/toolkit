// No JavaScript: one HTML file, or the content to go in another page
const escape = (value) => String(value ?? ``).replaceAll(`&`, `&amp;`).replaceAll(`<`, `&lt;`).replaceAll(`"`, `&quot;`);
const day = (date) => `<time datetime="${escape(date)}">${new Date(date).toLocaleDateString(`en-AU`, { day: `numeric`, month: `short`, year: `numeric` })}</time>`;
const plural = (count, one, many = `${one}s`) => `${count} ${count === 1 ? one : many}`;

const css = `
:root { color-scheme: light dark; --text: light-dark(#1a1a1a, #f2f2f2); --quiet: light-dark(#474747, #c9c9c9); --bg: light-dark(#fff, #161616); --panel: light-dark(#f4f4f4, #232323); --line: light-dark(#767676, #8f8f8f); --error: light-dark(#8a0f0f, #ffb3b3); --link: light-dark(#003e8a, #a8cdff); }
* { box-sizing: border-box; }
body { max-width: 70rem; margin: 0 auto; padding: 1rem; background: var(--bg); color: var(--text); font: 1.125rem/1.6 system-ui, sans-serif; overflow-wrap: anywhere; }
a { color: var(--link); }
td a { display: inline-flex; align-items: center; min-width: 2.75rem; min-height: 2.75rem; }
:focus-visible { outline: 3px solid var(--link); outline-offset: 2px; }
h2 { margin-top: 2.5rem; }
table { width: 100%; border-collapse: collapse; }
caption { color: var(--quiet); text-align: left; }
th, td { padding: 0.5rem; border-bottom: 1px solid var(--line); text-align: left; vertical-align: top; }
.a11y_error { color: var(--error); font-weight: 700; }
details { margin: 0.75rem 0; padding: 0 1rem; border-radius: 0.5rem; background: var(--panel); }
summary { padding: 0.75rem 0; font-weight: 700; cursor: pointer; }
li { margin-bottom: 1rem; }
li p { margin: 0.25rem 0; }
.a11y_quiet { color: var(--quiet); }
pre { margin: 0.25rem 0; white-space: pre-wrap; }
svg { display: block; width: 100%; height: 6rem; fill: var(--error); }
`;

const issueItem = (issue) => `<li>
<p>${escape(issue.message)}</p>
<pre><code>${escape(issue.context)}</code></pre>
<p class="a11y_quiet">${escape(issue.name)}${issue.looks.length ? ` (${escape(issue.looks.join(`, `))})` : ``}. ${issue.runner === `axe` ? `axe` : `HTML_CodeSniffer`}: <code>${escape(issue.code)}</code>, at <code>${escape(issue.selector)}</code>.
${issue.fixed ? `Fixed ${day(issue.fixed)}, first seen` : `First seen`} ${day(issue.firstSeen)}${issue.returned && !issue.fixed ? `, and back after being fixed` : ``}.</p>
</li>`;

const issueGroups = (issues) => [...Map.groupBy(issues, ({ component }) => component)]
	.sort(([, a], [, b]) => b.length - a.length)
	.map(([component, list]) => `<details class="a11y_issues"><summary>${escape(component)}: ${list.length}</summary><ul>${list.map(issueItem).join(``)}</ul></details>`)
	.join(``);

const chart = (runs) => {
	const most = Math.max(1, ...runs.map(({ errors }) => errors));
	return `<svg class="a11y_chart" viewBox="0 0 ${runs.length * 10} 100" preserveAspectRatio="none" aria-hidden="true">${runs.map(({ errors }, i) => `<rect x="${i * 10 + 1}" y="${100 - errors / most * 100}" width="8" height="${errors / most * 100}"/>`).join(``)}</svg>`;
};

/**
 * @param {ReturnType<typeof import('./history.js').emptyHistory>} history
 * @param {{ title?: string, repository?: string, level?: string }} [options] repository, like amykapernick/toolkit, links commits
 */
export const dashboardContent = ({ runs, issues, components }, { title = `Accessibility`, repository, level = `AA` } = {}) => {
	const latest = runs.at(-1);
	const open = issues.filter(({ fixed }) => !fixed);
	const errors = open.filter(({ type }) => type === `error`);
	const review = open.filter(({ type }) => type === `review`);
	const fixed = issues.filter((issue) => issue.fixed && issue.type === `error`).sort((a, b) => b.fixed.localeCompare(a.fixed));
	const commit = (hash) => (hash && repository ? `<a href="https://github.com/${escape(repository)}/commit/${escape(hash)}">${escape(hash.slice(0, 7))}</a>` : escape(hash?.slice(0, 7)));
	const failed = components.flatMap((item) => item.failed.map((failure) => ({ ...failure, component: item.component })));

	return `<h1>${escape(title)}</h1>
${latest ? `<p>${plural(latest.tested, `test`)} against WCAG 2 ${escape(level)} on ${day(latest.date)}: <strong${errors.length ? ` class="a11y_error"` : ``}>${plural(errors.length, `error`)}</strong>, and ${review.length} to check by hand.</p>` : `<p>Nothing has been tested yet.</p>`}
${failed.length ? `<h2>Couldn't be tested</h2><ul>${failed.map((item) => `<li>${escape(item.component)}, ${escape(item.name)} ${escape(item.look)}: ${escape(item.failed)}</li>`).join(``)}</ul>` : ``}
<h2>Errors</h2>
${issueGroups(errors) || `<p>None.</p>`}
<h2>To check by hand</h2>
${issueGroups(review) || `<p>None.</p>`}
<h2>Components</h2>
<table class="a11y_table"><caption>What was tested last time</caption><thead><tr><th scope="col">Component</th><th scope="col">Tests</th><th scope="col">Errors</th><th scope="col">To check</th></tr></thead>
<tbody>${[...components].sort((a, b) => b.errors - a.errors || a.component.localeCompare(b.component)).map((item) => `<tr><th scope="row">${escape(item.component)}</th><td>${item.tested}</td><td${item.errors ? ` class="a11y_error"` : ``}>${item.errors}</td><td>${item.review}</td></tr>`).join(``)}</tbody></table>
<h2>Fixed in the last 90 days</h2>
${issueGroups(fixed) || `<p>None.</p>`}
<h2>Runs</h2>
${runs.length > 1 ? chart(runs.slice(-30)) : ``}
<table class="a11y_table"><caption>Errors in the last 30 runs, newest first</caption><thead><tr><th scope="col">Date</th><th scope="col">Commit</th><th scope="col">Tests</th><th scope="col">Errors</th><th scope="col">To check</th></tr></thead>
<tbody>${runs.slice(-30).reverse().map((run) => `<tr><td>${day(run.date)}</td><td>${commit(run.commit)}</td><td>${run.tested}</td><td>${run.errors}</td><td>${run.review}</td></tr>`).join(``)}</tbody></table>
`;
};

/** The same, as a page of its own */
export const renderDashboard = (history, options = {}) => `<!doctype html>
<html lang="en-AU">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${escape(options.title ?? `Accessibility`)}</title><style>${css}</style></head>
<body>
<main>
${dashboardContent(history, options)}</main>
</body>
</html>
`;
