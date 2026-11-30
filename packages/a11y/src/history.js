const DAY = 24 * 60 * 60 * 1000;

export const emptyHistory = () => ({ runs: [], issues: [], components: [] });

const keyOf = (...parts) => parts.join(`\n`);

/**
 * Adds a run: new issues open, ones that are gone are fixed, and ones that return open again.
 * Anything that couldn't be tested keeps what it had.
 * @param {ReturnType<typeof emptyHistory>} history
 * @param {Awaited<ReturnType<import('./pa11y.js').runPa11y>>} results
 * @param {{ date: string, commit?: string }} run
 */
export const addRun = (history, results, { date, commit = null }) => {
	const untested = new Set(results.filter(({ failed }) => failed).map(({ component, name }) => keyOf(component, name)));
	const found = new Map();
	for (const { component, name, look, issues } of results) {
		for (const issue of issues) {
			const key = keyOf(component, name, issue.code, issue.selector);
			const entry = found.get(key) ?? { ...issue, component, name, looks: [] };
			if (look && !entry.looks.includes(look)) entry.looks.push(look);
			if (issue.type === `error`) entry.type = `error`;
			found.set(key, entry);
		}
	}

	const known = new Map(history.issues.map((issue) => [keyOf(issue.component, issue.name, issue.code, issue.selector), issue]));
	const issues = [...found].map(([key, issue]) => ({ ...issue, firstSeen: known.get(key)?.firstSeen ?? date, lastSeen: date, fixed: null, returned: Boolean(known.get(key)?.fixed ?? known.get(key)?.returned) }));
	for (const [key, issue] of known) {
		if (found.has(key)) continue;
		if (untested.has(keyOf(issue.component, issue.name)) || issue.fixed) issues.push(issue);
		else issues.push({ ...issue, fixed: date });
	}

	const open = issues.filter(({ fixed }) => !fixed);
	const count = (type, list = open) => list.filter((issue) => issue.type === type).length;
	const components = [...Map.groupBy(results, ({ component }) => component)].map(([component, list]) => {
		const own = open.filter((issue) => issue.component === component);
		return { component, tested: list.length, failed: list.filter(({ failed }) => failed).map(({ name, look, failed }) => ({ name, look, failed })), errors: count(`error`, own), review: count(`review`, own) };
	});
	return {
		runs: [...history.runs, { date, commit, tested: results.length, failed: results.filter(({ failed }) => failed).length, errors: count(`error`), review: count(`review`) }].slice(-100),
		// Fixed ones are kept for 90 days
		issues: issues.filter(({ fixed }) => !fixed || Date.parse(date) - Date.parse(fixed) < 90 * DAY),
		components,
	};
};
