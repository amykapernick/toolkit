// Named colours become hex
import { colord, extend } from 'colord';
import names from 'colord/plugins/names';
import valueParser from 'postcss-value-parser';
import { fixable } from './helpers.mjs';

extend([names]);

const COLOUR = /^(?:color|fill|stroke|--.*)$|(?:^|-)color$|^(?:background|border|outline|box-shadow|text-shadow|text-decoration)/;

export default fixable(`no-named-colours`, (name, hex) => `Use ${hex} instead of ${name}`, (root, report) => {
	root.walkDecls(COLOUR, (decl) => {
		const value = valueParser(decl.value);
		value.walk((node) => {
			if (node.type === `function` && node.value === `url`) return false;
			// transparent has no hex, and one letter can't be a colour
			if (node.type !== `word` || !/^[a-z]{3,}$/i.test(node.value) || node.value.toLowerCase() === `transparent`) return;
			const colour = colord(node.value);
			if (!colour.isValid()) return;
			const name = node.value;
			const hex = colour.toHex();
			report(decl, [name, hex], () => {
				node.value = hex;
				decl.value = value.toString();
			});
		});
	});
});
