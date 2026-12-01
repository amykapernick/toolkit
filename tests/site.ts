import { readFileSync } from 'node:fs';
import { siteFetch } from '@amykapernick/a11y';

const preview = process.env.BASE_URL;

/** Storybook's address: on a preview it's part of the site */
export const storybook = (framework: string) => `${preview ? new URL(`storybook`, preview).href : `http://localhost:4398`}/${framework === `Svelte` ? `svelte/` : ``}`;

/** Every story's id */
export const stories = async (framework: string): Promise<string[]> => {
	let index;
	if (preview) {
		const response = await siteFetch(`${storybook(framework)}index.json`);
		if (!response.ok) throw new Error(`${response.url} gave ${response.status}`);
		index = await response.json();
	}
	else index = JSON.parse(readFileSync(`storybook-static/${framework === `Svelte` ? `svelte/` : ``}index.json`, `utf8`));
	return Object.values<{ id: string; type: string }>(index.entries).filter(({ type }) => type === `story`).map(({ id }) => id);
};
