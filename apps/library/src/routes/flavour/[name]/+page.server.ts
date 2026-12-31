import { error } from '@sveltejs/kit';
import { ownerPage } from '#lib/server/owners.ts';
import { roleActions } from '#lib/server/ownerActions.ts';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = ({ params }) => {
	const owner = ownerPage(`flavour/${params.name}`);
	if (!owner) error(404, `No flavour called ${params.name}`);
	return { owner };
};

export const actions: Actions = roleActions;
