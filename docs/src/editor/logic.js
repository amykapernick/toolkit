import { MINIMUM, ROLES, TARGET, THEMES, contrastPairs, inherit, resolveFlavour } from '@amykapernick/tokens';

export const get = (object, path) => path.reduce((value, key) => value?.[key], object);

/** A copy with a value set, or removed if it's empty, along with any objects that leaves empty */
export const withValue = (object, [key, ...rest], value) => {
	const copy = { ...object };
	const next = rest.length ? withValue(copy[key] ?? {}, rest, value) : value;
	const empty = next === `` || next === undefined || (rest.length && !Object.keys(next).length);
	if (empty) delete copy[key];
	else copy[key] = next;
	return copy;
};

/** The flavours and themes on show, one column each */
export const columnsFor = (flavours, names, themes) => names.flatMap((name) => {
	const flavour = resolveFlavour(name, flavours);
	return themes.map((theme) => ({ name, theme, flavour, tokens: flavour[theme], pairs: contrastPairs(flavour[theme]) }));
});

/** The pairs a token is part of, worst first */
export const pairsFor = ({ pairs }, token) => pairs
	.filter(({ text, ground }) => text === token || ground === token)
	.sort((a, b) => a.ratio - b.ratio);

export const levelOf = (ratio) => (ratio < MINIMUM ? `fails AA` : ratio < TARGET ? `AA` : `AAA`);

/** Everything below AAA, worst first */
export const problemsIn = (columns) => columns
	.flatMap(({ name, theme, pairs }) => pairs.filter(({ ratio }) => ratio < TARGET).map((pair) => ({ name, theme, ...pair })))
	.sort((a, b) => a.ratio - b.ratio);

/** The flavours that give a colour a job */
export const usesOf = (flavours, hue) => Object.keys(flavours).filter((name) => {
	const { roles, accents } = inherit(name, flavours);
	return ROLES.some((role) => roles[role] === hue) || accents?.includes(hue);
});

/** Every word of a search, in any order */
export const matches = (text, search) => search.toLowerCase().split(/\s+/).every((word) => text.toLowerCase().includes(word));

export { THEMES };
