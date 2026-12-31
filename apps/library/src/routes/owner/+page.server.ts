import { fail, redirect } from '@sveltejs/kit';
import { newOwner } from '#lib/server/owners.ts';
import type { Actions } from './$types';

export const actions: Actions = {
	default: async ({ request }) => {
		const form = await request.formData();
		let key;
		try {
			key = newOwner(String(form.get(`name`) ?? ``).trim(), form.get(`kind`) === `brand` ? `brand` : `project`);
		}
		catch (problem) {
			return fail(400, { error: (problem as Error).message });
		}
		redirect(303, `/owner/${key}`);
	},
};
