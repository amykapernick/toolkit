import { defineConfig } from '@playwright/test';

export default defineConfig({
	testDir: `tests`,
	use: { baseURL: `http://localhost:4399` },
	webServer: {
		// Not `astro preview`: it can move itself to the background, and Playwright then leaves it running
		command: `npx vite preview docs --config docs/preview.config.mjs --outDir dist --port 4399 --strictPort`,
		url: `http://localhost:4399`,
		reuseExistingServer: false,
	},
});
