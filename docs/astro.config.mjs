import react from '@astrojs/react';
import svelte from '@astrojs/svelte';
import { defineConfig } from 'astro/config';

export default defineConfig({ integrations: [react(), svelte()], devToolbar: { enabled: false } });
