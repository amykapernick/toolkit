import { BASE, THEMES, flavours as built, inherit, validateFlavours } from '@amykapernick/tokens';
import { columnsFor, get, problemsIn, withValue } from './logic.js';

/** Edits save straight to flavours.json, one at a time, and can be undone */
class Editor {
	flavours = $state.raw(built);
	name = $state(BASE);
	theme = $state(`all`);
	saving = $state(false);
	canSave = $state(false);
	problem = $state(``);
	written = $state([]);
	history = $state([]);
	/** The token being edited: { token, name, theme } */
	picking = $state(null);
	/** For the samples: content.md as HTML, by heading, and a picture */
	content = $state.raw({});
	picture = $state.raw(null);
	#saved = built;
	#queue = Promise.resolve();

	names = $derived(this.name === `all` ? Object.keys(this.flavours) : [this.name]);
	themes = $derived(this.theme === `all` ? THEMES : [this.theme]);
	columns = $derived(columnsFor(this.flavours, this.names, this.themes));
	problems = $derived(problemsIn(this.columns));
	/** Where edits to the palette and settings go */
	target = $derived(this.name === `all` ? BASE : this.name);
	palette = $derived(inherit(this.target, this.flavours).palette);

	async load() {
		try {
			const response = await fetch(`/__flavours`);
			if (!response.headers.get(`content-type`)?.includes(`json`)) return;
			this.flavours = this.#saved = await response.json();
			this.canSave = true;
			this.history = [];
			this.problem = ``;
		}
		catch { /* A built site has nothing to load from */ }
	}

	/** Returns whether the edit was allowed */
	edit(path, value) {
		return this.#change(withValue(this.flavours, path, value), `${path.join(` `)}: ${value || `inherited`}`);
	}

	/** Several at once, undone together */
	editAll(edits) {
		const next = edits.reduce((flavours, [path, value]) => withValue(flavours, path, value), this.flavours);
		return this.#change(next, edits.map(([path, value]) => `${path.join(` `)}: ${value || `inherited`}`).join(`, `));
	}

	undo() {
		const previous = this.history.at(-1);
		if (!previous) return;
		this.history = this.history.slice(0, -1);
		if (!previous[this.name] && this.name !== `all`) this.name = BASE;
		this.flavours = previous;
		this.#save(`Undo`);
	}

	value(path) {
		return get(this.flavours, path) ?? ``;
	}

	#change(next, label) {
		const problems = validateFlavours(next);
		this.problem = problems.join(`. `);
		if (problems.length) return false;
		this.history = [...this.history, this.flavours];
		this.flavours = next;
		this.#save(label);
		return true;
	}

	#save(label) {
		if (!this.canSave) return;
		const flavours = this.flavours;
		this.#queue = this.#queue.then(async () => {
			this.saving = true;
			const response = await fetch(`/__flavours`, { method: `PUT`, headers: { 'content-type': `application/json` }, body: JSON.stringify({ flavours, loaded: this.#saved }) });
			if (response.ok) {
				this.#saved = flavours;
				this.written = [label, ...this.written];
			}
			else this.problem = (await response.json()).problems.join(`. `);
		}).catch(() => { this.problem = `The change wasn’t saved. Is the dev server running?`; })
			.finally(() => { this.saving = false; });
	}
}

export const editor = new Editor();
