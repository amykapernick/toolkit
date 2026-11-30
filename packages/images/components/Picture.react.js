import { createElement } from 'react';
import { pictureAttributes } from '../src/picture.js';

/** React names some attributes differently, and its style is an object */
const forReact = ({ srcset, fetchpriority, style: _, ...attributes }) => ({ ...attributes, srcSet: srcset, fetchPriority: fetchpriority });

export const Picture = ({ image, alt, sizes, priority, sources, fit = `cover`, position = `center`, style, ...rest }) => {
	const picture = pictureAttributes(image, { alt, sizes, priority, sources, fit, position });
	const blur = picture.img.style && { background: `url("${image.placeholder}") ${position}/${fit} no-repeat` };
	return createElement(
		`picture`,
		null,
		...picture.sources.map((source) => createElement(`source`, { key: `${source.media}${source.type}`, ...forReact(source) })),
		createElement(`img`, { ...forReact(picture.img), ...rest, style: { ...blur, ...style } }),
	);
};
