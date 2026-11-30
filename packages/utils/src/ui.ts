/** Where arrow/Home/End keys move to in a tab list, or null for other keys */
export const nextIndex = (key: string, index: number, length: number): number | null => {
	if (key === `ArrowRight`) return (index + 1) % length;
	if (key === `ArrowLeft`) return (index - 1 + length) % length;
	if (key === `Home`) return 0;
	if (key === `End`) return length - 1;
	return null;
};

/** Page numbers to show, with null for each gap. From house's Pagination */
export const pageNumbers = (current: number, total: number): (number | null)[] => {
	if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
	const pages = new Set([1, total, current - 1, current, current + 1]);
	if (current <= 3) [2, 3, 4, 5].forEach((page) => pages.add(page));
	if (current >= total - 2) [4, 3, 2, 1].forEach((back) => pages.add(total - back));
	const sorted = [...pages].filter((page) => page >= 1 && page <= total).sort((a, b) => a - b);
	return sorted.flatMap((page, i) => (i > 0 && page - sorted[i - 1] > 1 ? [null, page] : [page]));
};
