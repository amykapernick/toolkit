import { content, element, text } from './hast.js';

const CALLOUTS = {
	NOTE: [`Note`, `info`],
	TIP: [`Tip`, `success`],
	IMPORTANT: [`Important`, `info`],
	WARNING: [`Warning`, `warning`],
	CAUTION: [`Caution`, `error`],
};

/** `> [!NOTE]` becomes a notice, as on GitHub. Anything after it on the line is the title */
export const callouts = {
	name: `callouts`,
	element: {
		filter: [`blockquote`],
		visit(node, ctx) {
			const [first, ...rest] = content(node);
			const opening = first?.tagName === `p` && first.children[0];
			const match = opening?.type === `text` && /^\[!(\w+)\][ \t]*([^\n]*)\n?([^]*)$/.exec(opening.value);
			const [label, tone] = (match && CALLOUTS[match[1].toUpperCase()]) || [];
			if (!label) return;
			const [, , title, after] = match;
			const body = [...(after ? [text(after)] : []), ...first.children.slice(1)];
			ctx.replaceNode(node, element(
				`div`,
				{ className: [`tk-notice`], dataTone: tone },
				element(`p`, {}, element(`strong`, {}, text(title.trim() || label))),
				...(body.length ? [element(`p`, {}, ...body)] : []),
				...rest
			));
		},
	},
};

/** ```js title="config.js" caption="Where it goes" labels a code block */
export const codeTitles = {
	name: `code-titles`,
	code(node, ctx) {
		const find = (name) => new RegExp(`\\b${name}=(?:"([^"]*)"|'([^']*)')`).exec(node.meta ?? ``)?.slice(1).find(Boolean);
		const title = find(`title`);
		const caption = find(`caption`);
		if (!title && !caption) return;
		ctx.replaceNode(node, {
			type: `codeFigure`,
			data: { hName: `figure` },
			children: [
				{
					type: `codeCaption`,
					data: { hName: `figcaption` },
					children: [
						...(title ? [{ type: `inlineCode`, value: title }] : []),
						...(caption ? [{ type: `text`, value: `${title ? ` ` : ``}${caption}` }] : []),
					],
				},
				{ type: `code`, lang: node.lang, meta: node.meta, value: node.value },
			],
		});
	},
};

/** Code that scrolls can be reached by keyboard */
export const codeScroll = {
	name: `code-scroll`,
	element: {
		filter: [`pre`],
		visit(node, ctx) {
			if (node.properties?.tabIndex === undefined) ctx.setProperty(node, `tabIndex`, 0);
		},
	},
};

/**
 * Tables scroll sideways by mouse, touch or keyboard when they don't fit. A paragraph straight
 * after one starting "Table:" is its caption, otherwise it's named by the heading before it.
 */
export const tables = () => {
	let heading;
	return {
		name: `tables`,
		before() {
			heading = `Table`;
		},
		element: {
			filter: [`h1`, `h2`, `h3`, `h4`, `h5`, `h6`, `table`],
			visit(node, ctx) {
				if (node.tagName !== `table`) {
					heading = ctx.textContent(node);
					return;
				}
				const siblings = ctx.parent(node).children;
				const next = siblings.slice(ctx.indexOf(node) + 1).find((child) => child.type !== `text` || child.value.trim());
				const opening = next?.tagName === `p` && next.children[0];
				let caption;
				if (opening?.type === `text` && opening.value.startsWith(`Table: `)) {
					caption = element(`caption`, {}, text(opening.value.slice(7)), ...next.children.slice(1));
					ctx.removeNode(next);
				}
				const label = caption ? ctx.textContent(next).slice(7) : heading;
				const { tagName, properties, children } = node;
				// Something that scrolls has to be reachable by keyboard, and anything reachable needs a name
				ctx.replaceNode(node, element(
					`div`,
					{ className: [`tk-table`], role: `group`, tabIndex: 0, ariaLabel: label },
					element(tagName, properties, ...(caption ? [caption] : []), ...children)
				));
			},
		},
	};
};
