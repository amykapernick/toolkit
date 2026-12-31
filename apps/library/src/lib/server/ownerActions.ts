// Form actions for a flavour's, brand's or project's page
import { fail, redirect, type RequestEvent } from '@sveltejs/kit';
import { updateConfig, updateLibrary } from './library.ts';
import { setFontRole, setIconRole, setOtherFont } from './owners.ts';
import { resync, sync } from './sync.ts';

const refOf = ({ params }: RequestEvent) => (params.name ? `flavour/${params.name}` : `owner/${params.slug}`);

const attempt = (work: () => object) => {
	try {
		return work();
	}
	catch (problem) {
		return fail(400, { error: (problem as Error).message });
	}
};

const text = (form: FormData, name: string) => String(form.get(name) ?? ``).trim();

export const roleActions = {
	icon: async (event: RequestEvent) => {
		const form = await event.request.formData();
		return attempt(() => ({ message: `Saved`, ...setIconRole(refOf(event), text(form, `role`), text(form, `id`)) }));
	},
	font: async (event: RequestEvent) => {
		const form = await event.request.formData();
		return attempt(() => ({ message: `Saved`, ...setFontRole(refOf(event), text(form, `role`), text(form, `font`)) }));
	},
};

export const ownerActions = {
	...roleActions,
	otherFont: async (event: RequestEvent) => {
		const form = await event.request.formData();
		return attempt(() => ({ message: `Saved`, ...setOtherFont(refOf(event), text(form, `font`), form.get(`use`) === `yes`) }));
	},
	settings: async (event: RequestEvent) => {
		const form = await event.request.formData();
		const key = String(event.params.slug);
		const name = text(form, `name`);
		if (!name) return fail(400, { error: `Give it a name` });
		updateLibrary(({ owners }) => {
			const owner = owners[key];
			owner.name = name;
			owner.kind = form.get(`kind`) === `brand` ? `brand` : `project`;
			owner.format = form.get(`format`) === `sprite` ? `sprite` : `files`;
			owner.style = { colour: text(form, `colour`), stroke: text(form, `stroke`), size: text(form, `size`) };
		});
		updateConfig(({ links }) => {
			const folder = text(form, `folder`);
			if (folder) links[`owner/${key}`] = folder;
			else delete links[`owner/${key}`];
		});
		return { message: `Saved`, ...resync([`owner/${key}`]) };
	},
	sync: (event: RequestEvent) =>
		attempt(() => {
			const { folder, written, removed, missing } = sync(refOf(event));
			return { message: `Synced to ${folder}: ${written.length} written, ${removed.length} removed${missing.length ? `. Missing from the library: ${missing.join(`, `)}` : ``}` };
		}),
	delete: (event: RequestEvent) => {
		const key = String(event.params.slug);
		updateLibrary(({ owners, collections }) => {
			delete owners[key];
			for (const collection of Object.values(collections)) if (collection.for === `owner/${key}`) delete collection.for;
		});
		updateConfig(({ links }) => {
			delete links[`owner/${key}`];
		});
		redirect(303, `/`);
	},
};
