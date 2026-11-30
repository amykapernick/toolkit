import react from '@astrojs/react';
import svelte from '@astrojs/svelte';
import { defineConfig } from 'astro/config';
import flavourEditor from './flavour-editor.mjs';

export default defineConfig({ integrations: [react(), svelte()], devToolbar: { enabled: false }, vite: {
	plugins: [flavourEditor()],
	// Test runs write a lot of files, which aren't part of the site
	server: { watch: { ignored: [`**/tests/results/**`, `**/tests/report/**`] } },
} });
