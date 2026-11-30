/** @type {import('@storybook/svelte-vite').StorybookConfig} */
export default {
	stories: [`../stories/*.stories.svelte`],
	addons: [`@storybook/addon-svelte-csf`, `@storybook/addon-a11y`, `@storybook/addon-docs`],
	framework: `@storybook/svelte-vite`,
	core: { disableTelemetry: true },
};
