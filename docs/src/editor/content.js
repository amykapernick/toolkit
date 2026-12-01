// content.md as HTML for the editor's samples, by heading. Rendered when the page is built
import { renderMarkdown } from '@amykapernick/markdown';
import abbreviations from '../../config/abbreviations.config.mjs';
import source from './content.md?raw';

export const contentSamples = async () => {
	const [, ...parts] = source.split(/^## (.+)$/m);
	const samples = {};
	for (let i = 0; i < parts.length; i += 2) samples[parts[i]] = (await renderMarkdown(parts[i + 1], { abbreviations })).html;
	return samples;
};
