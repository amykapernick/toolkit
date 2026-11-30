// Says when a rule could be nested in the one before it. In place of stylelint-use-nesting, whose only
// release for Stylelint 18 says it needs 19
import stylelint from 'stylelint';

const ruleName = `toolkit/use-nesting`;
const messages = stylelint.utils.ruleMessages(ruleName, {
	expected: (selector, parent) => `Nest "${selector}" inside "${parent}"`,
});

/** What's left of a selector once it starts with another: ":hover", " .child", ".is_open" */
const nested = (selector, parent) => (selector.startsWith(parent) ? selector.slice(parent.length).match(/^(?:[\s>+~:[.#].*)$/)?.[0] : undefined);

const rule = (enabled) => (root, result) => {
	if (!enabled) return;
	root.walkRules((node) => {
		const previous = node.prev();
		if (previous?.type !== `rule` || node.selector === previous.selector) return;
		const canNest = node.selectors.every((selector) => previous.selectors.length === 1 && nested(selector, previous.selector));
		if (canNest) stylelint.utils.report({ ruleName, result, node, message: messages.expected(node.selector, previous.selector) });
	});
};

rule.ruleName = ruleName;
rule.messages = messages;
export default stylelint.createPlugin(ruleName, rule);
