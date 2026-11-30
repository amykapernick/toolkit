import { BASE, MINIMUM, ROLES, SHAPES, TARGET, THEMES, contrastPairs, declarations, distance, flavours as built, inherit, mixOklab, nearest, resolveFlavour, validateFlavours } from '@amykapernick/tokens';

type Flavours = Record<string, any>;

const SAVED = `Saved to flavours.json`;
const HEX = /^#[0-9a-f]{6}$/i;

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const picker = $<HTMLSelectElement>(`edit-name`);
const form = $<HTMLFormElement>(`editor`);
const fields = $(`fields`);
const problems = $(`problems`);
const preview = $(`preview`);
const status = $(`status`);
const save = $<HTMLButtonElement>(`save`);
const undo = $<HTMLButtonElement>(`undo`);

let loaded: Flavours = structuredClone(built);
let canSave = false;
try {
	const response = await fetch(`/__flavours`);
	if (response.ok && response.headers.get(`content-type`)?.includes(`json`)) {
		loaded = await response.json();
		canSave = true;
	}
}
catch { /* A built site can't save, but copying still works */ }

let draft: Flavours = structuredClone(loaded);
let current = draft[location.hash.slice(1)] ? location.hash.slice(1) : BASE;
/** The colour field "Use" fills in: the last one focused */
let target: HTMLInputElement | null = null;
const history_: { draft: Flavours; current: string; path: string }[] = [];

const get = (object: any, path: string[]) => path.reduce((value, key) => value?.[key], object);

/** Sets a value, or removes it and any objects left empty */
const set = (object: any, path: string[], value: unknown) => {
	const [key, ...rest] = path;
	if (!rest.length) {
		if (value === `` || value === undefined) delete object[key];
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

/** A swatch beside its label: text on any colour at all couldn't always be readable */
const chip = (value: string, label: string) => {
	const swatch = element(`span`, { className: `editor_swatch` });
	swatch.style.background = value;
	return element(`span`, { className: `editor_chip` }, swatch, label);
};

const button = (label: string, onclick: () => void, variant = `secondary`, tone?: string) => {
	const node = element(`button`, { className: `tk-button`, type: `button`, onclick }, label);
	node.dataset.variant = variant;
	if (tone) node.dataset.tone = tone;
	return node;
};

const labelled = (label: string, control: HTMLElement, id: string) => {
	control.id = id;
	return element(`div`, { className: `tk-field` }, element(`label`, { htmlFor: id }, label), control);
};

/** Typing in one field is one step to undo, however many letters it was */
const remember = (path: string) => {
	const last = history_.at(-1);
	if (last?.path === path && last.current === current) return;
	history_.push({ draft: structuredClone(draft), current, path });
};

const onEdit = (path: string[], value: string) => {
	remember(path.join(`.`));
	const text = value.trim();
	set(draft[current], path, path[0] === `accents` ? (text ? text.split(/[\s,]+/) : undefined) : text);
	status.textContent = ``;
	render();
};

const text = (label: string, path: string[], inherited = ``) => {
	const value = get(draft[current], path) ?? ``;
	const input = element(`input`, { value: Array.isArray(value) ? value.join(`, `) : value, placeholder: inherited });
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
	const id = path.join(`-`);
	const input = element(`input`, { value, placeholder: inherited, id });
	const swatch = element(`input`, { type: `color`, value: HEX.test(value) ? value : inherited || `#000000` });
	// Named by the visible label, so there's nothing hidden to fall out of step with it
	const name = element(`label`, { htmlFor: id, id: `${id}-label` }, label);
	swatch.setAttribute(`aria-labelledby`, name.id);
	input.addEventListener(`focus`, () => setTarget(input, label));
	input.addEventListener(`input`, () => {
		if (HEX.test(input.value)) swatch.value = input.value;
		onEdit(path, input.value);
	});
	swatch.addEventListener(`input`, () => {
		input.value = swatch.value;
		onEdit(path, swatch.value);
	});
	return element(`div`, { className: `tk-field` }, name, element(`div`, { className: `editor_colour` }, swatch, input));
};

const group = (legend: string, ...children: Node[]) => element(`fieldset`, {}, element(`legend`, {}, legend), ...children);

/** What a flavour gets from its parent. The base has none, so its own values are shown */
const parentOf = (name: string) => inherit(name === BASE ? BASE : draft[name].extends ?? BASE, draft);

/** How many jobs in how many flavours use a colour */
const uses = (hue: string) => {
	const found = Object.keys(draft).flatMap((name) => {
		const { roles, accents = [] } = inherit(name, draft) as any;
		const count = ROLES.filter((role: string) => roles[role] === hue).length + (accents.includes(hue) ? 1 : 0);
		return count ? [count] : [];
	});
	return found.length ? `${found.reduce((a, b) => a + b)} uses in ${found.length} flavour${found.length === 1 ? `` : `s`}` : `not used for a job`;
};

const buildForm = () => {
	const parent = parentOf(current);
	const hues = Object.keys(inherit(current, draft).palette);
	const others = Object.keys(draft).filter((name) => name !== current && name !== BASE);
	fields.replaceChildren(
		group(`Flavour`, text(`Label`, [`label`]), ...(current === BASE ? [] : [choice(`Parent`, [`extends`], others, BASE)]), text(`Accents`, [`accents`])),
		group(`What each colour does`, ...ROLES.map((role: string) => choice(role, [`roles`, role], [`neutral`, ...hues], parent.roles[role]))),
		...THEMES.map((theme: string) => group(`${theme} surfaces`, ...Object.keys(parent.roles[theme]).map((key) => colour(`${theme} ${key}`, [`roles`, theme, key], parent.roles[theme][key])))),
		group(`Fonts`, ...[`main`, `heading`, `display`, `code`].map((font) => text(`${font} font`, [`fonts`, font], parent.fonts[font]))),
		group(`Shape`, ...SHAPES.map((shape: string) => text(shape.replaceAll(`_`, ` `), [`shape`, shape], parent.shape[shape]))),
		...hues.map((hue) => group(`${hue}: ${uses(hue)}`, ...[`base`, `light`, `dark`].map((shade) => colour(`${hue} ${shade}`, [`palette`, hue, shade], parent.palette[hue]?.[shade]))))
	);
	const options = () => hues.flatMap((hue) => [`base`, `light`, `dark`].map((shade) => element(`option`, { value: `${hue}/${shade}` }, `${hue} ${shade}`)));
	for (const id of [`mix-a`, `mix-b`]) {
		const select = $<HTMLSelectElement>(id);
		const before = select.value;
		select.replaceChildren(...options(), element(`option`, { value: `#ffffff` }, `white`), element(`option`, { value: `#000000` }, `black`));
		select.value = before || (id === `mix-a` ? `${hues[0]}/base` : `#ffffff`);
	}
	setTarget(null);
};

const sample = (theme: string, flavour: any) => {
	const section = element(`section`, { className: `editor_preview`, ariaLabel: `${flavour.label}, ${theme}` });
	section.dataset.theme = theme;
	section.dataset.flavour = current;
	section.style.cssText = declarations(flavour).join(``);
	const pairs = contrastPairs(flavour[theme]);
	const below = pairs.filter((pair: any) => pair.ratio < TARGET);
	const failing = pairs.filter((pair: any) => pair.ratio < MINIMUM);
	section.append(
		element(`h2`, {}, `${flavour.label} ${theme}`),
		element(`div`, { className: `tk-card` },
			element(`h3`, {}, `Subheading`),
			element(`p`, {}, `Body text with `, element(`a`, { href: `#fields` }, `a link`), `.`),
			element(`div`, { className: `docs_row` }, button(`Save`, () => {}, `primary`), button(`Cancel`, () => {}), button(`Delete`, () => {}, `primary`, `danger`))),
		element(`p`, {}, failing.length ? `Fails AA: ${failing.map((p: any) => `${p.text} on ${p.ground}`).join(`, `)}`
			: below.length ? `AA. Below AAA: ${below.map((p: any) => `${p.text} on ${p.ground} (${p.ratio.toFixed(1)})`).join(`, `)}`
				: `AAA contrast`)
	);
	return section;
};

/** Every value that's different from what's saved, as paths */
const differences = (before: any, after: any, path: string[] = []): string[][] => {
	if (before && after && typeof before === `object` && typeof after === `object` && !Array.isArray(after)) {
		return [...new Set([...Object.keys(before), ...Object.keys(after)])].flatMap((key) => differences(before[key], after[key], [...path, key]));
	}
	return JSON.stringify(before) === JSON.stringify(after) ? [] : [path];
};

const renderChanges = () => {
	const changed = differences(loaded, draft);
	$(`change-count`).textContent = `(${changed.length})`;
	const show_ = (value: any) => (value === undefined ? `inherited` : typeof value === `object` && !Array.isArray(value) ? `added` : String(value));
	$(`changes`).replaceChildren(...changed.map((path) => {
		const name = path.join(` `);
		const revert = button(`Revert`, () => {
			history_.push({ draft: structuredClone(draft), current, path: `revert` });
			set(draft, path, structuredClone(get(loaded, path)));
			show(draft[current] ? current : BASE);
		});
		revert.setAttribute(`aria-label`, `Revert ${name}`);
		return element(`li`, {}, `${name}: ${show_(get(loaded, path))} to ${show_(get(draft, path))} `, revert);
	}));
};

const renderMatrix = () => {
	const search = $<HTMLInputElement>(`matrix-search`).value.trim().toLowerCase().split(/\s+/).filter(Boolean);
	const only = $<HTMLInputElement>(`matrix-problems`).checked;
	const names = $<HTMLSelectElement>(`matrix-scope`).value === `all` ? Object.keys(draft) : [current];
	const columns = names.flatMap((name) => {
		const flavour = resolveFlavour(name, draft) as any;
		return THEMES.map((theme: string) => {
			const worst = new Map<string, any>();
			for (const pair of contrastPairs(flavour[theme]) as any[]) {
				for (const token of [pair.text, pair.ground]) if (pair.ratio < (worst.get(token)?.ratio ?? Infinity)) worst.set(token, pair);
			}
			return { title: `${flavour.label} ${theme}`, tokens: flavour[theme], worst };
		});
	});
	const tokens = [...new Set(columns.flatMap((column) => Object.keys(column.tokens)))]
		.filter((token) => search.every((word) => token.includes(word)))
		.filter((token) => !only || columns.some(({ worst }) => worst.get(token)?.ratio < TARGET));
	$(`matrix-status`).textContent = `${tokens.length} colour${tokens.length === 1 ? `` : `s`}`;
	const cell = (column: any, token: string) => {
		const value = column.tokens[token];
		const pair = column.worst.get(token);
		const td = element(`td`, {}, value ? chip(value, value) : `none`);
		if (pair) td.append(element(`br`), `${pair.ratio.toFixed(1)}${pair.ratio < MINIMUM ? ` fails AA` : pair.ratio < TARGET ? ` AA` : ``}`);
		return td;
	};
	const head = (label: string, scope: string) => {
		const th = element(`th`, {}, label);
		th.scope = scope;
		return th;
	};
	$(`matrix`).replaceChildren(element(`table`, {},
		element(`thead`, {}, element(`tr`, {}, head(`Colour`, `col`), ...columns.map(({ title }) => head(title, `col`)))),
		element(`tbody`, {}, ...tokens.map((token) => element(`tr`, {}, head(token, `row`), ...columns.map((column) => cell(column, token)))))));
};

const render = () => {
	const found = validateFlavours(draft);
	problems.textContent = found.join(`. `);
	save.disabled = !canSave || found.length > 0;
	undo.disabled = !history_.length;
	renderChanges();
	// Keep the last good preview while a value is half typed
	if (found.length) return;
	const flavour = resolveFlavour(current, draft);
	preview.replaceChildren(...THEMES.map((theme: string) => sample(theme, flavour)));
	renderMatrix();
	renderFound();
	renderMix();
};

const show = (name: string) => {
	current = name;
	history.replaceState(null, ``, `#${name}`);
	picker.replaceChildren(...Object.entries(draft).map(([value, { label }]) => element(`option`, { value }, label || value)));
	picker.value = name;
	buildForm();
	render();
};

// ---- Find and mix

const setTarget = (input: HTMLInputElement | null, label = ``) => {
	target = input;
	$(`target`).textContent = input ? `Use fills in ${label}.` : `Select a colour field first, and Use will fill it in.`;
	for (const use of document.querySelectorAll<HTMLButtonElement>(`[data-use]`)) use.disabled = !input;
};

const useButton = (value: string) => {
	const use = button(`Use`, () => {
		if (!target) return;
		target.value = value;
		target.dispatchEvent(new Event(`input`));
	});
	use.dataset.use = ``;
	use.disabled = !target;
	use.setAttribute(`aria-label`, `Use ${value}`);
	return use;
};

const renderFound = () => {
	const value = $<HTMLInputElement>(`find`).value.trim();
	$(`nearest`).replaceChildren(...(HEX.test(value)
		? nearest(value, inherit(current, draft).palette).slice(0, 4).map((match: any) =>
			element(`li`, {}, chip(match.value, `${match.hue} ${match.shade} ${match.value}`), ` ${match.distance < 0.02 ? `almost identical` : `difference ${match.distance.toFixed(2)}`} `, useButton(match.value)))
		: []));
};

const renderMix = () => {
	const { palette } = inherit(current, draft);
	const read = (id: string) => {
		const { value } = $<HTMLSelectElement>(id);
		const [hue, shade] = value.split(`/`);
		return value.startsWith(`#`) ? value : palette[hue]?.[shade];
	};
	const [a, b] = [read(`mix-a`), read(`mix-b`)];
	if (!a || !b) return;
	const mixed = mixOklab(a, b, Number($<HTMLInputElement>(`mix-amount`).value) / 100);
	const [closest] = nearest(mixed, palette);
	$(`mixed`).replaceChildren(
		chip(mixed, mixed), ` `, useButton(mixed),
		...(closest.distance < 0.02 && distance(mixed, closest.value) > 0 ? [` Nearly the same as ${closest.hue} ${closest.shade} `, useButton(closest.value)] : []));
};

$(`find`).addEventListener(`input`, renderFound);
for (const id of [`mix-a`, `mix-b`, `mix-amount`]) $(id).addEventListener(`input`, renderMix);

if (`EyeDropper` in window) {
	$(`eyedropper`).hidden = false;
	$(`eyedropper`).addEventListener(`click`, async () => {
		try {
			const { sRGBHex } = await new (window as any).EyeDropper().open();
			$<HTMLInputElement>(`find`).value = sRGBHex;
			renderFound();
		}
		catch { /* Cancelled */ }
	});
}

// ---- Everything else

picker.addEventListener(`change`, () => {
	// The form can't be built from something that doesn't resolve
	if (validateFlavours(draft).length) {
		picker.value = current;
		return;
	}
	show(picker.value);
});

fields.addEventListener(`change`, (event) => {
	// A new parent changes every inherited value shown
	if ((event.target as HTMLElement).id === `extends` && !validateFlavours(draft).length) buildForm();
});

for (const id of [`matrix-search`, `matrix-scope`, `matrix-problems`]) {
	$(id).addEventListener(`input`, () => { if (!validateFlavours(draft).length) renderMatrix(); });
}

$(`add`).addEventListener(`click`, () => {
	const input = $<HTMLInputElement>(`new-name`);
	const name = input.value.trim();
	if (!/^[a-z][a-z0-9_]*$/.test(name) || draft[name]) {
		problems.textContent = draft[name] ? `There’s already a flavour called ${name}` : `Name it with lowercase letters, numbers and underscores`;
		return;
	}
	history_.push({ draft: structuredClone(draft), current, path: `add` });
	draft[name] = { label: name[0].toUpperCase() + name.slice(1).replaceAll(`_`, ` `) };
	input.value = ``;
	show(name);
});

undo.addEventListener(`click`, () => {
	const last = history_.pop();
	if (!last) return;
	draft = last.draft;
	status.textContent = ``;
	show(last.current);
});

form.addEventListener(`submit`, async (event) => {
	event.preventDefault();
	if (save.disabled) return;
	const response = await fetch(`/__flavours`, { method: `PUT`, headers: { 'content-type': `application/json` }, body: JSON.stringify({ flavours: draft, loaded }) });
	const result = await response.json();
	if (!response.ok) {
		problems.textContent = result.problems.join(`. `);
		return;
	}
	loaded = structuredClone(draft);
	status.textContent = SAVED;
	renderChanges();
	// The dev server reloads the page when the file changes, which would lose the message
	sessionStorage.setItem(`flavours-saved`, `1`);
});

$(`copy`).addEventListener(`click`, async () => {
	try {
		await navigator.clipboard.writeText(JSON.stringify(draft, null, `\t`));
		status.textContent = `Copied`;
	}
	catch { problems.textContent = `The browser wouldn’t allow copying`; }
});

window.addEventListener(`beforeunload`, (event) => {
	if (differences(loaded, draft).length) event.preventDefault();
});

show(current);
if (sessionStorage.getItem(`flavours-saved`)) {
	sessionStorage.removeItem(`flavours-saved`);
	status.textContent = SAVED;
}
if (!canSave) status.textContent = `Saving works when this site runs with npm run dev. You can still try things and copy the result.`;
