// Nested selectors start with &, so it's clear they're nested
import { fixable } from './helpers.mjs';

export default fixable(`nesting-ampersand`, (selector) => `Start "${selector}" with &`, (root, report) => {
	root.walkRules((node) => {
		if (node.parent?.type !== `rule` || node.selectors.every((selector) => selector.startsWith(`&`))) return;
		report(node, [node.selector], () => {
			node.selectors = node.selectors.map((selector) => (selector.startsWith(`&`) ? selector : `& ${selector}`));
		});
	});
});
