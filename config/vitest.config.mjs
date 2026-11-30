import { configDefaults, defineConfig } from 'vitest/config';

// The templates' own tests run in the projects made from them
export default defineConfig({
	test: {
		include: [`packages/*/test/**/*.test.js`, `docs/test/**/*.test.js`],
		exclude: [...configDefaults.exclude, `packages/cli/templates/**`],
	},
});
