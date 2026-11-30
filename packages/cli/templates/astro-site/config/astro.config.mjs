import { satteri } from '@astrojs/markdown-satteri';
import mdx from '@astrojs/mdx';
import { defineConfig } from 'astro/config';
import postcss from '@amykapernick/config/postcss';
import { markdownImages } from '@amykapernick/images';
import images from '@amykapernick/images/vite';
import { markdown } from '@amykapernick/markdown';
import abbreviations from './abbreviations.config.mjs';
import variables from './variables.config.mjs';

export default defineConfig({
	integrations: [mdx()],
	markdown: { processor: satteri(markdown({ abbreviations, images: markdownImages() })), syntaxHighlight: `prism` },
	vite: { plugins: [images()], css: { postcss: postcss({ variables }) } },
});
