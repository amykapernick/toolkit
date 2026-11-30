import { expect, it } from 'vitest';
import { renderDashboard } from '../src/dashboard.js';
import { addRun, emptyHistory } from '../src/history.js';

const issue = (code, type = `error`) => ({ type, code, message: `<b>Bad</b> ${code}`, selector: `#a`, context: `<a id="a">`, runner: `axe` });
const result = (look, issues, failed = null) => ({ component: `React: Button`, name: `Default`, look, url: ``, issues, failed });
const run = (history, date, ...results) => addRun(history, results, { date: `2026-12-${date}T00:00:00.000Z`, commit: `abcdef1234` });

it(`tracks an issue from first seen, to fixed, to back again`, () => {
	const first = run(emptyHistory(), `01`, result(`light`, [issue(`x`)]), result(`dark`, [issue(`x`)]));
	expect(first.issues).toMatchObject([{ code: `x`, looks: [`light`, `dark`], fixed: null, returned: false }]);
	expect(first.runs).toMatchObject([{ errors: 1, tested: 2 }]);

	const fixed = run(first, `02`, result(`light`, []), result(`dark`, []));
	expect(fixed.issues).toMatchObject([{ code: `x`, fixed: `2026-12-02T00:00:00.000Z` }]);
	expect(fixed.runs.at(-1).errors).toBe(0);

	const back = run(fixed, `03`, result(`light`, [issue(`x`)]));
	expect(back.issues).toMatchObject([{ firstSeen: `2026-12-01T00:00:00.000Z`, fixed: null, returned: true }]);
});

it(`doesn't call something fixed because it couldn't be tested`, () => {
	const first = run(emptyHistory(), `01`, result(`light`, [issue(`x`)]));
	const second = run(first, `02`, result(`light`, [], `Timed out`));
	expect(second.issues).toMatchObject([{ code: `x`, fixed: null }]);
	expect(second.runs.at(-1)).toMatchObject({ failed: 1, errors: 1 });
});

it(`forgets fixed issues after 90 days`, () => {
	const fixed = run(run(emptyHistory(), `01`, result(`light`, [issue(`x`)])), `02`, result(`light`, []));
	expect(addRun(fixed, [result(`light`, [])], { date: `2027-06-01T00:00:00.000Z` }).issues).toEqual([]);
});

it(`shows it all, escaped`, () => {
	const html = renderDashboard(run(emptyHistory(), `01`, result(`light`, [issue(`x`), issue(`y`, `review`)]), result(`dark`, [], `Timed out`)), { title: `Mine`, repository: `a/b` });
	expect(html).toContain(`<h1>Mine</h1>`);
	expect(html).toContain(`>1 error</strong>, and 1 to check`);
	expect(html).toContain(`https://github.com/a/b/commit/abcdef1234`);
	expect(html).toContain(`Timed out`);
	expect(html).toContain(`&lt;b>Bad`);
	expect(html).not.toContain(`<b>Bad`);
	expect(renderDashboard(emptyHistory())).toContain(`Nothing has been tested yet`);
});
