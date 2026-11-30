import { satteri } from '@astrojs/markdown-satteri';
import { defineConfig } from 'astro/config';
import postcss from '@amykapernick/config/postcss';
import { markdown } from '@amykapernick/markdown';
import variables from './variables.config.mjs';

export default defineConfig({
	markdown: { processor: satteri(markdown()), syntaxHighlight: `prism` },
	vite: { css: { postcss: postcss({ variables }) } },
});
