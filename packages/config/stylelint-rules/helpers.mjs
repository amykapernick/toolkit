import stylelint from 'stylelint';

/** A Stylelint rule that's on or off, and can fix what it finds */
export const fixable = (name, message, check) => {
	const ruleName = `toolkit/${name}`;
	const messages = stylelint.utils.ruleMessages(ruleName, { rejected: message });
	const rule = (enabled) => (root, result) => {
		if (!enabled) return;
		check(root, (node, args, fix) => stylelint.utils.report({ ruleName, result, node, message: messages.rejected(...args), fix }));
	};
	Object.assign(rule, { ruleName, messages, meta: { fixable: true } });
	return stylelint.createPlugin(ruleName, rule);
};
