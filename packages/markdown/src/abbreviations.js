import { element, text } from './hast.js';

const SKIP = /^(a|abbr|code|pre|h[1-6]|script|style|button)$/;
const escape = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, `\\$&`);

/**
 * Marks abbreviations. The first use also says what it stands for, as the tooltip on <abbr> can't
 * be reached by touch or keyboard, unless the writing already does.
 * @param {Record<string, string>} list like { WCAG: `Web Content Accessibility Guidelines` }
 */
export const abbreviations = (list) => () => {
	const names = Object.keys(list).sort((a, b) => b.length - a.length);
	// Not part of a longer word
	const pattern = new RegExp(`(?<![\\p{L}\\p{N}])(${names.map(escape).join(`|`)})(?![\\p{L}\\p{N}])`, `u`);
	let explained;
	return {
		name: `abbreviations`,
		before(root, ctx) {
			const all = ctx.textContent(root).toLowerCase();
			explained = new Set(names.filter((name) => all.includes(list[name].toLowerCase())));
		},
		text(node, ctx) {
			const parts = node.value.split(pattern);
			if (parts.length === 1) return;
			for (let parent = ctx.parent(node); parent; parent = ctx.parent(parent)) if (SKIP.test(parent.tagName ?? ``)) return;
			ctx.replaceNode(node, parts.filter(Boolean).flatMap((part) => {
				if (!Object.hasOwn(list, part)) return [text(part)];
				const abbr = element(`abbr`, { title: list[part] }, text(part));
				if (explained.has(part)) return [abbr];
				explained.add(part);
				return [abbr, text(` (${list[part]})`)];
			}));
		},
	};
};
