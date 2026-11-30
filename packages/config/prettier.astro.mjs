// Combine with the main one: { ...base, ...astro }. Needs prettier-plugin-astro
export default {
	plugins: [`prettier-plugin-astro`],
	overrides: [{ files: `*.astro`, options: { parser: `astro`, astroAllowShorthand: true } }],
};
