// At most three decimal places
import valueParser from 'postcss-value-parser';
import { fixable } from './helpers.mjs';

const LONG = /(\d*\.\d{4,})/g;
const round = (number) => String(Number(Number(number).toFixed(3)));

export default fixable(`number-precision`, (value) => `Use at most 3 decimal places in "${value}"`, (root, report) => {
	root.walkDecls((decl) => {
		const value = valueParser(decl.value);
		value.walk((node) => {
			if (node.type === `function` && node.value === `url`) return false;
			if (node.type !== `word` || !/^[-+]?\d*\.\d{4,}/.test(node.value)) return;
			const before = node.value;
			report(decl, [before], () => {
				node.value = before.replace(LONG, round);
				decl.value = value.toString();
			});
		});
	});
});
