import { satteri } from '@astrojs/markdown-satteri';
import mdx from '@astrojs/mdx';
import react from '@astrojs/react';
import svelte from '@astrojs/svelte';
import { defineConfig } from 'astro/config';
import images from '@amykapernick/images/vite';
import { markdown } from '@amykapernick/markdown';
import abbreviations from './abbreviations.config.mjs';
import flavourEditor from './flavour-editor.mjs';

export default defineConfig({
	integrations: [react(), svelte(), mdx()],
	markdown: { processor: satteri(markdown({ abbreviations })), syntaxHighlight: `prism` },
	devToolbar: { enabled: false },
	vite: {
		plugins: [flavourEditor(), images()],
		// Test runs write a lot of files, which aren't part of the site
		server: { watch: { ignored: [`**/tests/results/**`, `**/tests/report/**`] } },
	},
});
