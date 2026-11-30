// Needs prettier-plugin-astro in the project. From talks and amys_kapers
import base from './index.mjs';

export default {
	...base,
	plugins: [`prettier-plugin-astro`],
	overrides: [{ files: `*.astro`, options: { parser: `astro`, astroAllowShorthand: true } }],
};
