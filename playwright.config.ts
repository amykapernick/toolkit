import { defineConfig } from '@playwright/test';

// Not `astro preview`: it can move itself to the background, and Playwright then leaves it running
const serve = (dir: string, port: number) => ({
	command: `npx vite preview ${dir} --config docs/preview.config.mjs --outDir ${dir === `docs` ? `dist` : `.`} --port ${port} --strictPort`,
	url: `http://localhost:${port}`,
	reuseExistingServer: false,
});

export default defineConfig({
	testDir: `tests`,
	fullyParallel: true,
	// One at a time locally, so it does not overpower the computer
	workers: process.env.CI ? 2 : 1,
	use: { baseURL: `http://localhost:4399` },
	webServer: [serve(`docs`, 4399), serve(`storybook-static`, 4398)],
});
