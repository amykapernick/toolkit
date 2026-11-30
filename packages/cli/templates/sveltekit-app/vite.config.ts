import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';
import postcss from '@amykapernick/config/postcss';
import variables from './config/variables.mjs';

export default defineConfig({
	plugins: [sveltekit()],
	css: { postcss: postcss({ variables }) },
});
