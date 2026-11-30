import { fileURLToPath } from 'node:url';
import { defineConfig } from '@playwright/test';

const root = fileURLToPath(new URL(`..`, import.meta.url));

// Not `astro preview`: it can move itself to the background, and Playwright then leaves it running
const serve = (dir, port) => ({
	command: `npx vite preview ${dir} --config docs/config/preview.config.mjs --outDir ${dir === `docs` ? `dist` : `.`} --port ${port} --strictPort`,
	cwd: root,
	url: `http://localhost:${port}`,
	reuseExistingServer: false,
});

export default defineConfig({
	testDir: `${root}tests`,
	outputDir: `${root}tests/results`,
	fullyParallel: true,
	// One at a time locally, so it doesn't overpower the computer
	workers: process.env.CI ? 2 : 1,
	use: { baseURL: `http://localhost:4399` },
	webServer: [serve(`docs`, 4399), serve(`storybook-static`, 4398)],
});
