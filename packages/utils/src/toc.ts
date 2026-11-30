type Heading = { text: string; depth: number; slug: string };
type Entry = { heading: string; link: string; items: { heading: string; link: string }[] };

/** Groups h3s under their h2. An h3 before any h2 is skipped. From toc.js in blog and front-end-testing */
export const tableOfContents = (headings: Heading[]): Entry[] => {
	const entries: Entry[] = [];
	for (const { text, depth, slug } of headings) {
		if (depth === 2) entries.push({ heading: text, link: slug, items: [] });
		if (depth === 3) entries.at(-1)?.items.push({ heading: text, link: slug });
	}
	return entries;
};
