// Framework-free version of house's theme.ts
export type Theme = `light` | `dark`;

const KEY = `theme`;

const stored = (): Theme | null => {
	// Storage access throws when site data is blocked
	try {
		const value = localStorage.getItem(KEY);
		return value === `light` || value === `dark` ? value : null;
	}
	catch {
		return null;
	}
};

/** The chosen theme, or the device's. `light` on the server */
export const getTheme = (): Theme => {
	if (typeof window === `undefined`) return `light`;
	return stored() ?? (matchMedia(`(prefers-color-scheme: dark)`).matches ? `dark` : `light`);
};

/** Saves a choice and applies it. `null` goes back to following the device */
export const setTheme = (theme: Theme | null) => {
	if (theme) document.documentElement.dataset.theme = theme;
	else delete document.documentElement.dataset.theme;
	try {
		if (theme) localStorage.setItem(KEY, theme);
		else localStorage.removeItem(KEY);
	}
	catch {
		// Still applied for this page
	}
};

/** Inline this in <head> so the saved theme applies before first paint */
export const themeScript = `try{var t=localStorage.getItem('${KEY}');if(t==='light'||t==='dark')document.documentElement.dataset.theme=t}catch(e){}`;
