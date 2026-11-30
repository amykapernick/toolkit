export const slugify = (text: string) =>
	text
		.normalize(`NFKD`)
		.replace(/[̀-ͯ]/g, ``)
		.toLowerCase()
		.replace(/[^a-z0-9]+/g, `-`)
		.replace(/^-+|-+$/g, ``);

/** Slugs that stay unique within a document: repeats get -2, -3. From house's markdown.ts */
export const createSlugger = () => {
	const used = new Set<string>();
	return (text: string) => {
		const base = slugify(text);
		let slug = base;
		for (let count = 2; used.has(slug); count += 1) slug = `${base}-${count}`;
		used.add(slug);
		return slug;
	};
};

/** Fills {{name}} placeholders, leaving unknown ones alone. From wedding-template's placeholders.mjs */
export const fillPlaceholders = (text: string, values: Record<string, string>, escape = (value: string) => value) =>
	text.replace(/\{\{(\w+)\}\}/g, (match, name: string) => (Object.hasOwn(values, name) ? escape(values[name]) : match));
