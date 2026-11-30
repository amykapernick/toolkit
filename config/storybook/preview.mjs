// Shared by the React and Svelte Storybooks
import '@amykapernick/tokens/fonts.css';
import '@amykapernick/tokens/css';
import '@amykapernick/styles/index.css';
import { flavours, resolveFlavour } from '@amykapernick/tokens';

const names = Object.keys(flavours);
const accents = [...new Set(names.flatMap((name) => resolveFlavour(name).accents))];

const withFlavour = (story, { globals }) => {
	const { dataset } = document.documentElement;
	dataset.flavour = globals.flavour;
	if (globals.theme === `device`) delete dataset.theme;
	else dataset.theme = globals.theme;
	if (globals.accent === `none`) delete dataset.accent;
	else dataset.accent = globals.accent;
	return story();
};

export default {
	decorators: [withFlavour],
	initialGlobals: { flavour: names[0], theme: `device`, accent: `none` },
	globalTypes: {
		flavour: {
			description: `Flavour`,
			toolbar: { title: `Flavour`, icon: `paintbrush`, dynamicTitle: true, items: names.map((value) => ({ value, title: flavours[value].label })) },
		},
		theme: {
			description: `Theme`,
			toolbar: { title: `Theme`, icon: `mirror`, dynamicTitle: true, items: [{ value: `device`, title: `Device theme` }, { value: `light`, title: `Light` }, { value: `dark`, title: `Dark` }] },
		},
		accent: {
			description: `Accent (Joey only)`,
			toolbar: { title: `Accent`, icon: `contrast`, dynamicTitle: true, items: [{ value: `none`, title: `Default accent` }, ...accents.map((value) => ({ value, title: value }))] },
		},
	},
	parameters: {
		backgrounds: { disable: true },
		controls: { expanded: true },
		a11y: {
			test: `error`,
			options: { runOnly: [`wcag2a`, `wcag2aa`, `wcag2aaa`, `wcag21a`, `wcag21aa`, `wcag22aa`], rules: { 'color-contrast-enhanced': { enabled: true } } },
		},
		options: { storySort: { order: [`Overview`, `Components`] } },
	},
	tags: [`autodocs`],
};
