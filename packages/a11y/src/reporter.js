// Lists AAA problems that didn't fail and things a person needs to check, at the end of the run and
// in the GitHub job summary
import { appendFileSync } from 'node:fs';

export const summarise = (notes) => {
	const lines = [];

	for (const [type, heading] of [[`AAA`, `Below AAA`], [`needs review`, `Needs a person to check`]]) {
		const found = notes.filter((item) => item.type === type);

		if (!found.length) continue;

		const byText = Map.groupBy(found, ({ description }) => description.trim());

		lines.push(`### ${heading} (${byText.size})`, ``);
		for (const [text, items] of byText) {
			const [first, ...rest] = text.split(`\n`);

			lines.push(`- ${first}${items.length > 1 ? ` (${items.length} times)` : ``}`, ...rest.slice(0, 6).map((line) => `  ${line.trimEnd()}`));
		}
		lines.push(``);
	}

	return lines.join(`\n`);
};

export default class A11yReporter {
	notes = [];

	onTestEnd(test, result) {
		this.notes.push(...(result.annotations ?? test.annotations).filter(({ description }) => description));
	}

	onEnd() {
		const summary = summarise(this.notes);

		if (!summary) return;
		console.log(`\n${summary}`);
		if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, `## Accessibility\n\n${summary}\n`);
	}
}
