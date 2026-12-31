import { error } from '@sveltejs/kit';
import { ownerPage } from '#lib/server/owners.ts';
import { ownerActions } from '#lib/server/ownerActions.ts';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = ({ params }) => {
	const owner = ownerPage(`owner/${params.slug}`);
	if (!owner) error(404, `No brand or project called ${params.slug}`);
	return { owner };
};

export const actions: Actions = ownerActions;
