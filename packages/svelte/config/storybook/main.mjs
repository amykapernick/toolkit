/** @type {import('@storybook/svelte-vite').StorybookConfig} */
export default {
	stories: [`../../stories/*.stories.svelte`],
	addons: [`@storybook/addon-svelte-csf`, `@storybook/addon-a11y`, `@storybook/addon-docs`],
	framework: { name: `@storybook/svelte-vite`, options: { builder: { viteConfigPath: `config/vite.config.mjs` } } },
	core: { disableTelemetry: true },
};
