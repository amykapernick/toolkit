import adapter from '@sveltejs/adapter-node';
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';
import postcss from '@amykapernick/config/postcss';
import variables from './variables.config.mjs';

export default defineConfig({
	// The server reads and writes the library, so it runs in Node rather than as a static site
	plugins: [sveltekit({ adapter: adapter() })],
	css: { postcss: postcss({ variables }) },
});
