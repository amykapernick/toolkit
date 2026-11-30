// Nests a rule in the one before it, when it's for the same element or something inside it
import { fixable } from './helpers.mjs';

/** What's left of a selector once it starts with another: ":hover", " .child", ".is_open" */
const nested = (selector, parent) => (selector.startsWith(parent) ? selector.slice(parent.length).match(/^[\s>+~:[.#].*$/)?.[0] : undefined);

export default fixable(`use-nesting`, (selector, parent) => `Nest "${selector}" inside "${parent}"`, (root, report) => {
	root.walkRules((node) => {
		const previous = node.prev();
		if (previous?.type !== `rule` || previous.selectors.length !== 1 || node.selector === previous.selector) return;
		const inside = node.selectors.map((selector) => nested(selector, previous.selector));
		if (!inside.every(Boolean)) return;
		report(node, [node.selector, previous.selector], () => {
			node.selectors = inside.map((selector) => `&${selector}`);
			previous.append(node);
		});
	});
});
