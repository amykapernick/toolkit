import { BASE, MINIMUM, ROLES, SHAPES, TARGET, THEMES, contrastPairs, declarations, flavours as built, inherit, resolveFlavour, validateFlavours } from '@amykapernick/tokens';

const SAVED = `Saved to flavours.json`;

type Flavours = Record<string, any>;

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const picker = $<HTMLSelectElement>(`edit-name`);
const form = $<HTMLFormElement>(`fields`);
const problems = $(`problems`);
const preview = $(`preview`);
const status = $(`status`);
const save = $<HTMLButtonElement>(`save`);

let loaded: Flavours = structuredClone(built);
let canSave = false;
try {
	const response = await fetch(`/__flavours`);
	if (response.ok && response.headers.get(`content-type`)?.includes(`json`)) {
		loaded = await response.json();
		canSave = true;
	}
}
catch { /* A built site can't save; Copy JSON still works */ }

let draft: Flavours = structuredClone(loaded);
let current = draft[location.hash.slice(1)] ? location.hash.slice(1) : BASE;

const get = (object: any, path: string[]) => path.reduce((value, key) => value?.[key], object);

/** Sets a value, or removes it and any objects left empty */
const set = (object: any, path: string[], value: string) => {
	const [key, ...rest] = path;
	if (!rest.length) {
		if (value === ``) delete object[key];
		else object[key] = value;
		return;
	}
	object[key] ??= {};
	set(object[key], rest, value);
	if (!Object.keys(object[key]).length) delete object[key];
};

const element = <K extends keyof HTMLElementTagNameMap>(tag: K, props: Partial<HTMLElementTagNameMap[K]> = {}, ...children: (Node | string)[]) => {
	const node = Object.assign(document.createElement(tag), props);
	node.append(...children);
	return node;
};

const labelled = (label: string, control: HTMLElement, id: string) => {
	control.id = id;
	return element(`div`, { className: `tk-field` }, element(`label`, { htmlFor: id }, label), control);
};

const onEdit = (path: string[], value: string) => {
	set(draft[current], path, value.trim());
	status.textContent = ``;
	render();
};

const text = (label: string, path: string[], inherited = ``) => {
	const input = element(`input`, { value: get(draft[current], path) ?? ``, placeholder: inherited });
	input.addEventListener(`input`, () => onEdit(path, input.value));
	return labelled(label, input, path.join(`-`));
};

const choice = (label: string, path: string[], options: string[], inherited: string) => {
	const select = element(`select`, {}, element(`option`, { value: `` }, `${inherited} (inherited)`), ...options.map((value) => element(`option`, { value }, value)));
	select.value = get(draft[current], path) ?? ``;
	select.addEventListener(`change`, () => onEdit(path, select.value));
	return labelled(label, select, path.join(`-`));
};

const colour = (label: string, path: string[], inherited = ``) => {
	const value = get(draft[current], path) ?? ``;
	const input = element(`input`, { value, placeholder: inherited, id: path.join(`-`) });
	const swatch = element(`input`, { type: `color`, value: value || inherited || `#000000`, ariaLabel: `Pick ${label}` });
	input.addEventListener(`input`, () => {
		if (/^#[0-9a-f]{6}$/i.test(input.value)) swatch.value = input.value;
		onEdit(path, input.value);
	});
	swatch.addEventListener(`input`, () => {
		input.value = swatch.value;
		onEdit(path, swatch.value);
	});
	return element(`div`, { className: `tk-field` }, element(`label`, { htmlFor: input.id }, label), element(`div`, { className: `editor_colour` }, swatch, input));
};

const group = (legend: string, ...children: Node[]) => element(`fieldset`, {}, element(`legend`, {}, legend), ...children);

/** What a flavour gets from its parent. The base has none, so its own values are shown */
const parentOf = (name: string) => inherit(name === BASE ? BASE : draft[name].extends ?? BASE, draft);

const buildForm = () => {
	const parent = parentOf(current);
	const hues = Object.keys(inherit(current, draft).palette);
	const others = Object.keys(draft).filter((name) => name !== current && name !== BASE);
	form.replaceChildren(
		group(`Flavour`, text(`Label`, [`label`]), ...(current === BASE ? [] : [choice(`Parent`, [`extends`], others, BASE)])),
		group(`What each colour does`, ...ROLES.map((role: string) => choice(role, [`roles`, role], [`neutral`, ...hues], parent.roles[role]))),
		...THEMES.map((theme: string) => group(`${theme} surfaces`, ...Object.keys(parent.roles[theme]).map((key) => colour(`${theme} ${key}`, [`roles`, theme, key], parent.roles[theme][key])))),
		group(`Fonts`, ...[`main`, `heading`, `display`, `code`].map((font) => text(`${font} font`, [`fonts`, font], parent.fonts[font]))),
		group(`Shape`, ...SHAPES.map((shape: string) => text(shape.replaceAll(`_`, ` `), [`shape`, shape], parent.shape[shape]))),
		...hues.map((hue) => group(hue, ...[`base`, `light`, `dark`].map((shade) => colour(`${hue} ${shade}`, [`palette`, hue, shade], parent.palette[hue]?.[shade]))))
	);
};

const sample = (theme: string, flavour: any) => {
	const section = element(`section`, { className: `editor_preview`, ariaLabel: `${flavour.label}, ${theme}` });
	section.dataset.theme = theme;
	section.dataset.flavour = current;
	section.style.cssText = declarations(flavour).join(``);
	const pairs = contrastPairs(flavour[theme]);
	const below = pairs.filter((pair: any) => pair.ratio < TARGET);
	const failing = pairs.filter((pair: any) => pair.ratio < MINIMUM);
	const button = (label: string, variant: string, tone?: string) => {
		const node = element(`button`, { className: `tk-button`, type: `button` }, label);
		node.dataset.variant = variant;
		if (tone) node.dataset.tone = tone;
		return node;
	};
	section.append(
		element(`h2`, {}, `${flavour.label} ${theme}`),
		element(`div`, { className: `tk-card` },
			element(`h3`, {}, `Subheading`),
			element(`p`, {}, `Body text with `, element(`a`, { href: `#fields` }, `a link`), `.`),
			element(`div`, { className: `docs_row` }, button(`Save`, `primary`), button(`Cancel`, `secondary`), button(`Delete`, `primary`, `danger`))),
		element(`p`, {}, failing.length ? `Fails AA: ${failing.map((p: any) => `${p.text} on ${p.ground}`).join(`, `)}`
			: below.length ? `AA. Below AAA: ${below.map((p: any) => `${p.text} on ${p.ground} (${p.ratio.toFixed(1)})`).join(`, `)}`
				: `AAA contrast`)
	);
	return section;
};

const render = () => {
	const found = validateFlavours(draft);
	problems.textContent = found.join(`. `);
	save.disabled = !canSave || found.length > 0;
	// Keep the last good preview while a value is half typed
	if (found.length) return;
	const flavour = resolveFlavour(current, draft);
	preview.replaceChildren(...THEMES.map((theme: string) => sample(theme, flavour)));
};

const show = (name: string) => {
	current = name;
	history.replaceState(null, ``, `#${name}`);
	picker.replaceChildren(...Object.entries(draft).map(([value, { label }]) => element(`option`, { value }, label || value)));
	picker.value = name;
	buildForm();
	render();
};

picker.addEventListener(`change`, () => {
	// The form can't be built from something that doesn't resolve
	if (validateFlavours(draft).length) {
		picker.value = current;
		return;
	}
	show(picker.value);
});
form.addEventListener(`submit`, (event) => event.preventDefault());
form.addEventListener(`change`, (event) => {
	// A new parent changes every inherited value shown
	if ((event.target as HTMLElement).id === `extends` && !validateFlavours(draft).length) buildForm();
});

$(`add`).addEventListener(`click`, () => {
	const input = $<HTMLInputElement>(`new-name`);
	const name = input.value.trim();
	if (!/^[a-z][a-z0-9_]*$/.test(name) || draft[name]) {
		problems.textContent = draft[name] ? `There’s already a flavour called ${name}` : `Name it with lowercase letters, numbers and underscores`;
		return;
	}
	draft[name] = { label: name[0].toUpperCase() + name.slice(1).replaceAll(`_`, ` `) };
	input.value = ``;
	show(name);
});

save.addEventListener(`click`, async () => {
	const response = await fetch(`/__flavours`, { method: `PUT`, headers: { 'content-type': `application/json` }, body: JSON.stringify({ flavours: draft, loaded }) });
	const result = await response.json();
	if (!response.ok) {
		problems.textContent = result.problems.join(`. `);
		return;
	}
	loaded = structuredClone(draft);
	status.textContent = `Saved to flavours.json`;
});

$(`copy`).addEventListener(`click`, async () => {
	try {
		await navigator.clipboard.writeText(JSON.stringify(draft, null, `\t`));
		status.textContent = `Copied`;
	}
	catch { problems.textContent = `The browser wouldn’t allow copying`; }
});

window.addEventListener(`beforeunload`, (event) => {
	if (JSON.stringify(draft) !== JSON.stringify(loaded)) event.preventDefault();
});

show(current);
if (sessionStorage.getItem(`flavours-saved`)) {
	sessionStorage.removeItem(`flavours-saved`);
	status.textContent = SAVED;
}
if (!canSave) status.textContent = `Saving works when this site runs with npm run dev. You can still try things and copy the JSON.`;
