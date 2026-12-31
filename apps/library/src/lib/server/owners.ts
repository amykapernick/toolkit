// What uses icons and fonts: the toolkit's flavours (`flavour/<name>`), and private brands and projects
// (`owner/<slug>`). Each picks an icon for each role (close, menu…) and a font for each (heading, main…),
// and can have collections of other icons it uses
import { FONTS, families, iconRoles } from '@amykapernick/tokens';
import { hasIcon, iconSvg, readLibrary, styleOf, slug, updateLibrary, type Owner } from './library.ts';
import { firstFamily, readFlavours, resolvedFlavour, updateFlavour, withFamily } from './flavours.ts';
import { resync } from './sync.ts';

export const ROLE = /^[a-z][a-z0-9-]*$/;
export { iconRoles, FONTS as fontRoles };

/** Everything that can be given icons and fonts, for menus */
export const allOwners = () => {
	const flavours = Object.entries(readFlavours()).map(([name, flavour]) => ({ ref: `flavour/${name}`, name: flavour.label, kind: `flavour` }));
	const owners = Object.entries(readLibrary().owners).map(([key, owner]) => ({ ref: `owner/${key}`, name: owner.name, kind: owner.kind }));
	return [...flavours, ...owners.sort((a, b) => a.name.localeCompare(b.name))];
};

export const newOwner = (name: string, kind: Owner[`kind`]) => {
	const key = slug(name).replaceAll(`/`, `-`);
	if (!key) throw new Error(`Give it a name with letters or numbers in it`);
	updateLibrary(({ owners }) => {
		if (owners[key]) throw new Error(`There's already one called ${owners[key].name}`);
		owners[key] = { name, kind, icons: {}, fonts: {}, otherFonts: [], style: { colour: `currentColor`, stroke: ``, size: `` }, format: `files` };
	});
	return key;
};

const checkRole = (role: string) => {
	if (!ROLE.test(role)) throw new Error(`Role names are lowercase letters, numbers and hyphens, like external-link`);
};

/** Sets or clears (empty `id`) the icon for a role */
export const setIconRole = (ref: string, role: string, id: string) => {
	checkRole(role);
	if (id && !hasIcon(id)) throw new Error(`There's no icon ${id} in the library`);
	const [kind, key] = ref.split(`/`);
	const change = (icons: Record<string, string>) => {
		if (id) icons[role] = id;
		else delete icons[role];
	};
	if (kind === `flavour`) updateFlavour(key, (flavour) => change((flavour.icons ??= {})));
	else {
		updateLibrary(({ owners }) => {
			if (!owners[key]) throw new Error(`There's no brand or project called ${key}`);
			change(owners[key].icons);
		});
	}
	return resync([ref]);
};

/**
 * Sets or clears (empty `font`) the font for a role. A flavour's fonts are CSS font stacks, so the
 * family goes first and the fallbacks stay
 */
export const setFontRole = (ref: string, role: string, font: string) => {
	checkRole(role);
	const { fonts } = readLibrary();
	if (font && !fonts[font]) throw new Error(`There's no font ${font} in the library`);
	const [kind, key] = ref.split(`/`);
	if (kind === `flavour`) {
		if (!FONTS.includes(role)) throw new Error(`A flavour's fonts are ${FONTS.join(`, `)}`);
		const stack = resolvedFlavour(key)?.fonts[role] ?? ``;
		updateFlavour(key, (flavour) => {
			flavour.fonts ??= {};
			if (font) flavour.fonts[role] = withFamily(stack, fonts[font].family);
			else delete flavour.fonts[role];
		});
		return {};
	}
	updateLibrary(({ owners }) => {
		if (!owners[key]) throw new Error(`There's no brand or project called ${key}`);
		if (font) owners[key].fonts[role] = font;
		else delete owners[key].fonts[role];
	});
	return resync([ref]);
};

/** Adds or removes a font a brand or project uses without a role */
export const setOtherFont = (ref: string, font: string, use: boolean) => {
	const [kind, key] = ref.split(`/`);
	if (kind !== `owner`) throw new Error(`Only brands and projects have other fonts`);
	if (use && !readLibrary().fonts[font]) throw new Error(`There's no font ${font} in the library`);
	updateLibrary(({ owners }) => {
		if (!owners[key]) throw new Error(`There's no brand or project called ${key}`);
		const others = new Set(owners[key].otherFonts ?? []);
		if (use) others.add(font);
		else others.delete(font);
		owners[key].otherFonts = [...others];
	});
	return resync([ref]);
};

/** Everything a flavour, brand or project uses, for its page */
export const ownerPage = (ref: string) => {
	const [kind, key] = ref.split(`/`);
	const library = readLibrary();
	const byFamily = Object.fromEntries(Object.entries(library.fonts).map(([id, font]) => [font.family.toLowerCase(), id]));
	const icon = (id: string) => ({ id, svg: iconSvg(id), tags: library.tags[id] ?? [], style: styleOf(id) });

	let base;
	if (kind === `flavour`) {
		const flavour = resolvedFlavour(key);
		if (!flavour) return null;
		base = {
			name: flavour.label,
			kind,
			parent: flavour.parent,
			roles: Object.entries(flavour.icons).map(([role, id]) => ({ role, id, inherited: !(role in flavour.ownIcons) })),
			fonts: FONTS.map((role) => {
				const family = firstFamily(flavour.fonts[role]);
				return { role, family, stack: flavour.fonts[role] ?? ``, id: byFamily[family.toLowerCase()] ?? ``, inToolkit: family in families };
			}),
		};
	}
	else {
		const owner = library.owners[key];
		if (!owner) return null;
		base = {
			...owner,
			otherFonts: (owner.otherFonts ?? []).map((id) => ({ id, family: library.fonts[id]?.family ?? id })),
			parent: null,
			roles: Object.entries(owner.icons).map(([role, id]) => ({ role, id, inherited: false })),
			fonts: Object.entries(owner.fonts).map(([role, id]) => ({ role, family: library.fonts[id]?.family ?? id, stack: ``, id, inToolkit: false })),
		};
	}
	const roles = base.roles.map((role) => ({ ...role, icon: hasIcon(role.id) ? icon(role.id) : null }));
	const collections = Object.entries(library.collections)
		.filter(([, collection]) => collection.for === ref)
		.map(([name, collection]) => ({ slug: name, name: collection.name, count: collection.icons.length }));
	const every = new Set([...base.roles.map((role) => role.id), ...collections.flatMap(({ slug: name }) => library.collections[name].icons)]);
	return {
		...base,
		ref,
		key,
		roles,
		collections,
		everyIcon: [...every].filter(hasIcon).map(icon),
		suggestedRoles: iconRoles.filter((role) => !base.roles.some((used) => used.role === role)),
		libraryFonts: Object.entries(library.fonts).map(([id, font]) => ({ id, family: font.family })),
	};
};

/** For each font in the library, which flavours, brands and projects use it, and for what */
export const fontUsage = () => {
	const { owners, fonts } = readLibrary();
	const used: Record<string, { ref: string; name: string; role: string }[]> = {};
	const add = (id: string, use: { ref: string; name: string; role: string }) => (used[id] ??= []).push(use);
	const byFamily = Object.fromEntries(Object.entries(fonts).map(([id, font]) => [font.family.toLowerCase(), id]));
	for (const [name, flavour] of Object.entries(readFlavours())) {
		for (const [role, stack] of Object.entries(flavour.fonts ?? {})) {
			const id = byFamily[firstFamily(stack).toLowerCase()];
			if (id) add(id, { ref: `flavour/${name}`, name: flavour.label, role });
		}
	}
	for (const [key, owner] of Object.entries(owners)) {
		for (const [role, id] of Object.entries(owner.fonts)) add(id, { ref: `owner/${key}`, name: owner.name, role });
		for (const id of owner.otherFonts ?? []) add(id, { ref: `owner/${key}`, name: owner.name, role: `other` });
	}
	return used;
};
