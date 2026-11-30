/** Groups h3s under their h2, for a table of contents. An h3 before any h2 is skipped */
export const tableOfContents = (headings) => {
	const entries = [];
	for (const { text, depth, slug } of headings) {
		if (depth === 2) entries.push({ heading: text, link: slug, items: [] });
		if (depth === 3) entries.at(-1)?.items.push({ heading: text, link: slug });
	}
	return entries;
};
