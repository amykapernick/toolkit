import react from '@astrojs/react';
import svelte from '@astrojs/svelte';
import { defineConfig } from 'astro/config';
import flavourEditor from './flavour-editor.mjs';

export default defineConfig({ integrations: [react(), svelte()], devToolbar: { enabled: false }, vite: { plugins: [flavourEditor()] } });
