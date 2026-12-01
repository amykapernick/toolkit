/** Where arrow/Home/End keys move to in a tab list, or null for other keys */
export const nextIndex = (key: string, index: number, length: number): number | null => {
	if (key === `ArrowRight`) return (index + 1) % length;
	if (key === `ArrowLeft`) return (index - 1 + length) % length;
	if (key === `Home`) return 0;
	if (key === `End`) return length - 1;
	return null;
};

/** Page numbers to show, with null for each gap. */
export const pageNumbers = (current: number, total: number): (number | null)[] => {
	if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
	const pages = new Set([1, total, current - 1, current, current + 1]);
	if (current <= 3) [2, 3, 4, 5].forEach((page) => pages.add(page));
	if (current >= total - 2) [4, 3, 2, 1].forEach((back) => pages.add(total - back));
	const sorted = [...pages].filter((page) => page >= 1 && page <= total).sort((a, b) => a - b);
	return sorted.flatMap((page, i) => (i > 0 && page - sorted[i - 1] > 1 ? [null, page] : [page]));
};

export type Sort = { key: string; direction: `ascending` | `descending` };

/** A sorted copy, with numbers in strings in number order. The same list if there's no sort */
export const sortRows = <Row extends Record<string, unknown>>(rows: Row[], sort?: Sort | null): Row[] => {
	if (!sort) return rows;
	const order = sort.direction === `ascending` ? 1 : -1;
	const value = (row: Row) => row[sort.key];
	return rows.toSorted((a, b) => {
		const [first, second] = [value(a), value(b)];
		if (typeof first === `number` && typeof second === `number`) return (first - second) * order;
		return String(first ?? ``).localeCompare(String(second ?? ``), undefined, { numeric: true }) * order;
	});
};

/** The sort after pressing a column's heading: ascending, then the other way */
export const nextSort = (key: string, sort?: Sort | null): Sort =>
	({ key, direction: sort?.key === key && sort.direction === `ascending` ? `descending` : `ascending` });

/** "Alex Lee" is AL, "Alex" is A */
export const initials = (name: string): string => {
	const words = name.trim().split(/\s+/);
	const letters = words.length > 1 ? [words[0], words.at(-1) ?? ``] : words;
	return letters.map((word) => [...word][0] ?? ``).join(``).toUpperCase();
};

/** A whole percentage, from 0 to 100 */
export const percent = (value: number, max = 100): number => (max > 0 ? Math.round(Math.min(1, Math.max(0, value / max)) * 100) : 0);
