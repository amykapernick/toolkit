import { defaultSchema, sanitize } from 'hast-util-sanitize';

const { attributes, tagNames } = defaultSchema;
const own = /^(user-content-[\w-]+|footnote-label)$/;

/** What GitHub allows, with ids only for footnotes */
const schema = {
	...defaultSchema,
	// Footnotes are already prefixed, and no other ids are let through
	clobber: [],
	clobberPrefix: ``,
	tagNames: [...tagNames, `figure`, `figcaption`, `abbr`],
	attributes: {
		...attributes,
		'*': attributes[`*`].filter((name) => name !== `id`),
		'a': [...attributes.a, [`id`, own]],
		'li': [...attributes.li, [`id`, own]],
		'h2': [...(attributes.h2 ?? []), [`id`, own]],
		'abbr': [`title`],
	},
};

/** Takes out anything unsafe, like scripts. Runs first, so it never sees what other plugins add */
export const sanitise = {
	name: `sanitise`,
	before(root, ctx) {
		ctx.replaceNode(root, sanitize(root, schema));
	},
};
