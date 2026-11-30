// The Svelte Storybook shows up in this one's sidebar. Built, it's in the svelte/ folder
/** @type {import('@storybook/react-vite').StorybookConfig} */
export default {
	stories: [`../../stories/*.stories.tsx`],
	addons: [`@storybook/addon-a11y`, `@storybook/addon-docs`],
	framework: `@storybook/react-vite`,
	core: { disableTelemetry: true },
	refs: (_, { configType }) => ({
		svelte: { title: `Svelte`, url: configType === `DEVELOPMENT` ? `http://localhost:6007` : `./svelte` },
	}),
};
