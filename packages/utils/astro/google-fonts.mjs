// From wedding-template
// The fonts in wedding.config.json come from Google Fonts. They're downloaded when the site is built,
// then served from the site itself (Astro's Fonts API). Shared by config/astro.config.mjs, which
// registers them, and utils/fonts.ts, which uses them.
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

/** The CSS variable Astro puts a font's (hashed) family name in */
export const googleFontVariable = (family) => `--font_google_${family.toLowerCase().replace(/[^a-z0-9]/g, ``)}`;

/**
 * Every numeric font-weight in the site's styles and components, plus 400 and 700 for normal and
 * bold text (e.g. **bold** in the Markdown content), so only those weights are downloaded.
 * @param {string} srcDir
 */
export const usedFontWeights = (srcDir) => {
	const found = new Set([`400`, `700`]);
	for (const file of readdirSync(srcDir, { recursive: true, encoding: `utf8` })) {
		if (!/\.(css|astro|tsx)$/.test(file)) continue;
		for (const [, weight] of readFileSync(join(srcDir, file), `utf8`).matchAll(/font-weight:\s*(\d{3})/g)) {
			found.add(weight);
		}
	}
	return [...found].sort();
};

/**
 * Astro's font settings for each family.
 * @param {string[]} families from wedding.config.json
 * @param {string[]} weights from usedFontWeights
 * @param {() => any} provider fontProviders.google
 * @returns {NonNullable<import('astro').AstroUserConfig['fonts']>}
 */
export const googleFonts = (families, weights, provider) =>
	[...new Set(families)].map((family) => ({
		provider: provider(),
		name: family,
		cssVariable: googleFontVariable(family),
		// Astro skips any of these a font doesn't come in, and the browser uses the closest one
		weights,
		styles: [`normal`, `italic`],
		// utils/fonts.ts adds the fallbacks
		fallbacks: [],
		display: `block`,
	}));
