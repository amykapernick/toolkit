// Which manual checks a change needs. axe and lint can't judge these, so a person has to
export const marker = `<!-- a11y-manual-checks -->`;

export const checks = [
	{ id: `dialog`, test: /<dialog|<Modal\b|showModal\(|role=["'`{]*(alert)?dialog/, label: `Dialogs: focus starts somewhere sensible, stays inside, and returns to what opened it`, section: `Keyboard` },
	{ id: `menu`, test: /role=["'`{]*(menu|listbox|combobox|tree|grid)\b|popovertarget|\bpopover\b(?==|>|\s)|<Tooltip\b|role=["'`{]*tooltip/, label: `Menus, popovers and tooltips: Escape closes them, arrow keys work, and the pointer can move onto them`, section: `Keyboard` },
	{ id: `live`, test: /aria-live|role=["'`{]*(status|alert|log)\b|<output\b|<Notice\b/, label: `Status messages: a screen reader announces them once, without moving focus`, section: `Screen reader` },
	{ id: `media`, test: /<(video|audio)\b/, label: `Video and audio: captions, a transcript or audio description, and controls that work by keyboard`, section: `Media` },
	{ id: `embed`, test: /<iframe\b/, label: `Embeds: they have a title, Tab gets in and out, and the content inside is accessible`, section: `Media` },
	{ id: `image`, test: /<(img|picture)\b|<(Blur)?Image\b/, label: `Images: the alt text says what the image is for, and decorative ones have empty alt text`, section: `Screen reader` },
	{ id: `drag`, test: /draggable|ondrag|onpointermove|ontouchmove|onPointerMove|onTouchMove|dndzone/i, label: `Dragging and gestures: there's a way to do it with single clicks and with the keyboard`, section: `Pointer` },
	{ id: `form`, test: /<form\b/, label: `Forms: errors say what's wrong and how to fix it, and nothing submits or moves on its own`, section: `Forms` },
	{ id: `file`, test: /type=["'`{]*file/, label: `File uploads: they work by keyboard, and progress and errors are announced`, section: `Forms` },
	{ id: `motion`, test: /@keyframes|\banimation(-name)?:|<marquee|\.animate\(/, label: `Motion: nothing flashes, long movement can be paused, and reduced motion is respected`, section: `Visual` },
	{ id: `shortcut`, test: /addEventListener\(["'`]key(down|up|press)|svelte:(window|document)[^>]*onkey/, label: `Keyboard shortcuts: single-key ones can be turned off or only work while focused`, section: `Keyboard` },
];

/** @param {{ path: string, content: string }[]} files */
export const detect = (files) => checks
	.map((check) => ({ ...check, files: files.filter(({ content }) => check.test.test(content)).map(({ path }) => path) }))
	.filter(({ files: found }) => found.length);

const tickedIds = (body) => new Set([...body.matchAll(/^- \[[xX]\] .*<!-- (\w+) -->$/gm)].map(([, id]) => id));

/** The comment for a pull request. Ticks in the last comment are kept */
export const comment = (found, previous = ``) => {
	const ticked = tickedIds(previous);
	const items = found.map(({ id, label, section, files }) =>
		`- [${ticked.has(id) ? `x` : ` `}] **${section}** ${label} (${files.slice(0, 3).map((file) => `\`${file}\``).join(`, `)}${files.length > 3 ? ` and ${files.length - 3} more` : ``}) <!-- ${id} -->`);

	return [marker, `### Manual accessibility checks`, ``, `This change has things automated tests can't judge. Try each one, then tick it.`, ``, ...items].join(`\n`);
};

/** Items left to tick in a comment */
export const remaining = (body) => body.match(/^- \[ \] /gm)?.length ?? 0;
