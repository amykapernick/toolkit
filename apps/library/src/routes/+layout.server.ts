import { redirect } from '@sveltejs/kit';
import { listSets, readConfig, readLibrary } from '#lib/server/library.ts';
import { allOwners, fontRoles, iconRoles } from '#lib/server/owners.ts';
import type { Library } from '#lib/server/library.ts';
import type { LayoutServerLoad } from './$types';

export const load: LayoutServerLoad = ({ url }) => {
	const { library, links } = readConfig();
	const owners = allOwners();
	if (!library) {
		if (url.pathname !== `/setup`) redirect(303, `/setup`);
		return {
			library: null,
			links,
			sets: [],
			owners,
			iconRoles,
			fontRoles,
			collections: {} as Library[`collections`],
			sources: {} as Library[`sources`],
		};
	}
	const { collections, sources } = readLibrary();
	return { library, links, sets: listSets(), owners, iconRoles, fontRoles, collections, sources };
};
