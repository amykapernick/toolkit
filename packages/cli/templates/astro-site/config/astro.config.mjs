import { defineConfig } from 'astro/config';
import postcss from '@amykapernick/config/postcss';
import variables from './variables.mjs';

export default defineConfig({
	vite: { css: { postcss: postcss({ variables }) } },
});
