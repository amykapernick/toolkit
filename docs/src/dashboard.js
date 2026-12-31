import { dashboardContent } from '@amykapernick/a11y/dashboard';

export const content = (history) => dashboardContent(history, { title: `Accessibility`, repository: `amykapernick/toolkit`, level: `AAA` });

/** The newest results that were saved */
export const newest = async () => {
	const response = await fetch(`https://raw.githubusercontent.com/amykapernick/toolkit/prod/a11y-dashboard/history.json?${Date.now()}`, { signal: AbortSignal.timeout(10_000) });
	if (!response.ok) throw new Error(`GitHub gave ${response.status}`);
	return response.json();
};
