import adapter from '@sveltejs/adapter-static';
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';
import postcss from '@amykapernick/config/postcss';
import images from '@amykapernick/images/vite';
import variables from './variables.config.mjs';

export default defineConfig({
	plugins: [images(), sveltekit({ adapter: adapter({ fallback: `index.html` }) })],
	css: { postcss: postcss({ variables }) },
});
