/** From house's currency.ts */
export const formatCurrency = (value: number, { locale = `en-AU`, currency = `AUD` } = {}) =>
	value.toLocaleString(locale, { style: `currency`, currency });

/** date-fns format strings, from house's dateFormats.ts */
export const DATE_FORMATS = {
	/** 3 Jul */
	short: `d MMM`,
	/** 3 Jul 2026 */
	full: `d MMM yyyy`,
	/** 2026-07-03 */
	iso: `yyyy-MM-dd`,
	/** Jul 2026 */
	month: `MMM yyyy`,
	/** Wednesday */
	dayName: `EEEE`,
	/** Wed */
	weekdayShort: `EEE`,
	/** 24 November */
	dayMonth: `d MMMM`,
} as const;

/** 75 → "1m 15s", 3900 → "1h 05m". From scavenger-hunt's kit.tsx */
export const formatDuration = (seconds: number) => {
	const h = Math.floor(seconds / 3600);
	const m = Math.floor(seconds / 60) % 60;
	const s = Math.floor(seconds % 60);
	return h ? `${h}h ${String(m).padStart(2, `0`)}m` : `${m}m ${String(s).padStart(2, `0`)}s`;
};

/** A message worth showing someone. From scavenger-hunt's kit.tsx */
export const errorText = (error: unknown) => {
	const message = error instanceof Error ? error.message : String((error as { message?: string } | null)?.message ?? error);
	return /fetch|network/i.test(message) ? `Couldn’t reach the server. Check your connection and try again.` : message;
};
