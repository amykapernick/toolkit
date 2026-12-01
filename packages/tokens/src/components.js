// Which tokens each component uses, for the flavour editor. Slot names say what the colour is for
const button = (name, colour, text, ink) => ({
	name,
	slots: { 'background': colour, text, 'border': colour, 'hover background': `surface_bg`, 'hover text': ink },
});
const notice = (name) => ({ name, slots: { background: `${name}_bg`, border: `${name}_ink`, text: `text_primary`, strong: `${name}_ink` } });

const callout = (tone) => ({ [`${tone} background`]: `${tone}_bg`, [`${tone} title and border`]: `${tone}_ink` });
const text = { 'text': `text_primary`, 'link': `link` };
const input = { background: `input_bg`, border: `input_border`, text: `text_primary`, help: `text_secondary` };
const table = { 'heading background': `navy`, 'heading text': `navy_text`, 'stripe': `raised_bg`, 'border': `border`, 'caption': `text_secondary` };
const pill = (name) => ({ name, slots: { border: name, background: `surface_bg`, text: `text_primary` } });

/** Named after their file in packages/styles, apart from `basics`, `content` and `picture` */
export const components = {
	'basics': [{ name: `text`, slots: { 'background': `page_bg`, 'text': `text_primary`, 'quieter text': `text_secondary`, 'heading': `heading`, 'subheading': `subheading`, 'link': `link`, 'focus ring': `focus` } }],
	'content': [
		{ name: `headings`, slots: { 'h1 and h2': `heading`, 'h3 to h5': `subheading` } },
		{ name: `text`, slots: text },
		{ name: `lists`, slots: text },
		{ name: `quote`, slots: text },
		{ name: `code`, slots: { 'background': `surface_bg`, 'border': `border`, 'text': `text_primary`, 'language, caption and comments': `text_secondary`, 'keywords': `primary_ink`, 'strings': `success_ink`, 'numbers': `error_ink`, 'functions': `info_ink` } },
		{ name: `callouts`, slots: { text: `text_primary`, ...callout(`info`), ...callout(`success`), ...callout(`warning`), ...callout(`error`) } },
		{ name: `table`, slots: table },
		{ name: `figure`, slots: { caption: `text_primary` } },
		{ name: `other HTML`, slots: { text: `text_primary` } },
	],
	'button': [
		button(`primary`, `primary`, `primary_text`, `primary_ink`),
		{ name: `secondary`, slots: { 'text': `primary_ink`, 'border': `primary`, 'hover background': `primary`, 'hover text': `primary_text` } },
		{ name: `text`, slots: { text: `primary_ink` } },
		{ name: `disabled`, slots: { background: `primary`, text: `primary_text` } },
		button(`success`, `success`, `success_text`, `success_ink`),
		button(`warning`, `warning`, `warning_text`, `warning_ink`),
		button(`danger`, `error`, `error_text`, `error_ink`),
	],
	'card': [
		{ name: `raised`, slots: { top: `surface_bg`, bottom: `raised_bg`, border: `border`, text: `text_primary` } },
		{ name: `plain`, slots: { background: `surface_bg`, border: `border`, text: `text_primary` } },
		{ name: `primary`, slots: { background: `primary`, text: `primary_text` } },
	],
	'empty-state': [{ name: `empty state`, slots: { heading: `heading`, text: `text_secondary`, border: `input_border` } }],
	'external-link': [{ name: `link`, slots: { 'text and icon': `link` } }],
	'field': [
		{ name: `input`, slots: input },
		{ name: `error`, slots: { ...input, 'error and border': `error_ink` } },
		{ name: `select`, slots: input },
		{ name: `textarea`, slots: input },
		{ name: `checkbox`, slots: { checked: `primary`, text: `text_primary`, help: `text_secondary` } },
	],
	'modal': [{ name: `dialog`, slots: { background: `surface_bg`, border: `border`, heading: `heading`, text: `text_primary` } }],
	'notice': [notice(`info`), notice(`success`), notice(`warning`), notice(`error`)],
	'page-title': [{ name: `page title`, slots: { heading: `heading` } }],
	'pagination': [{ name: `pages`, slots: { 'current background': `primary`, 'current text': `primary_text`, 'other text': `primary_ink`, 'other border': `primary` } }],
	'picture': [{ name: `picture`, slots: {} }],
	'pill': [pill(`primary`), { name: `outline`, slots: { border: `primary`, text: `text_primary` } }, pill(`green`), pill(`navy`), pill(`orange`)],
	'segmented': [{ name: `option`, slots: { 'background': `surface_bg`, 'text': `primary_ink`, 'chosen background': `primary`, 'chosen text': `primary_text` } }],
	'skeleton': [{ name: `rows`, slots: { bar: `border`, shimmer: `raised_bg` } }],
	'table': [{ name: `rows`, slots: table }],
	'tabs': [{ name: `tab`, slots: { 'text': `text_secondary`, 'chosen text': `primary_ink`, 'line': `border` } }],
	'tooltip': [{ name: `tooltip`, slots: { background: `text_primary`, text: `page_bg` } }],
};
