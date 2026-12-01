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
const chosen = { 'background': `surface_bg`, 'border': `input_border`, 'text': `text_primary`, 'chosen background': `primary`, 'chosen text': `primary_text` };
const status = (name) => ({ name, slots: { background: `${name}_bg`, border: `${name}_ink`, text: `text_primary` } });
const pill = (name) => ({ name, slots: { border: name, background: `surface_bg`, text: `text_primary` } });

/** Named after their file in packages/styles, if they have one */
export const components = {
	'basics': [{ name: `text`, slots: { 'background': `page_bg`, 'text': `text_primary`, 'quieter text': `text_secondary`, 'heading': `heading`, 'subheading': `subheading`, 'link': `link`, 'focus ring': `focus` } }],
	'content': [
		{ name: `headings`, slots: { 'h1 and h2': `heading`, 'h3 to h5': `subheading` } },
		{ name: `text`, slots: text },
		{ name: `lists`, slots: text },
		{ name: `quote`, slots: { text: `text_primary`, line: `primary_ink` } },
		{ name: `code`, slots: { 'background': `surface_bg`, 'border': `border`, 'text': `text_primary`, 'language, caption and comments': `text_secondary`, 'keywords': `primary_ink`, 'strings': `success_ink`, 'numbers': `error_ink`, 'functions': `info_ink` } },
		{ name: `callouts`, slots: { text: `text_primary`, ...callout(`info`), ...callout(`success`), ...callout(`warning`), ...callout(`error`) } },
		{ name: `table`, slots: table },
		{ name: `figure`, slots: { caption: `text_secondary` } },
		{ name: `other HTML`, slots: { 'text': `text_primary`, 'key background': `surface_bg`, 'key border': `input_border`, 'mark': `accent_fill`, 'mark text': `accent_text`, 'line': `border`, 'progress': `primary` } },
	],
	'autocomplete': [{ name: `autocomplete`, slots: input }],
	'avatar': [{ name: `avatar`, slots: { background: `primary`, text: `primary_text` } }],
	'breadcrumbs': [{ name: `breadcrumbs`, slots: { 'link': `link`, 'current page': `text_primary`, 'separator': `text_secondary` } }],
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
	'card-grid': [{ name: `card grid`, slots: {} }],
	'choice-pills': [
		{ name: `one`, slots: chosen },
		{ name: `several`, slots: chosen },
	],
	'colour-select': [{ name: `colour select`, slots: input }],
	'confirm-dialog': [{ name: `confirm dialog`, slots: { background: `surface_bg`, confirm: `error`, cancel: `primary_ink` } }],
	'copy-button': [{ name: `copy button`, slots: { text: `primary_ink`, border: `primary` } }],
	'date-field': [
		{ name: `date`, slots: input },
		{ name: `time`, slots: input },
	],
	'definition-list': [
		{ name: `plain`, slots: { text: `text_primary` } },
		{ name: `stats`, slots: { background: `surface_bg`, border: `border`, term: `text_secondary`, value: `text_primary` } },
	],
	'details': [{ name: `details`, slots: { background: `surface_bg`, border: `border`, text: `text_primary` } }],
	'drawer': [
		{ name: `right`, slots: { background: `surface_bg`, border: `border`, heading: `heading`, text: `text_primary` } },
		{ name: `left`, slots: { background: `surface_bg`, border: `border`, heading: `heading`, text: `text_primary` } },
	],
	'empty-state': [{ name: `empty state`, slots: { heading: `heading`, text: `text_secondary`, border: `input_border` } }],
	'error-summary': [{ name: `error summary`, slots: { 'background': `error_bg`, 'border, heading and links': `error_ink` } }],
	'external-link': [{ name: `link`, slots: { 'text and icon': `link` } }],
	'field': [
		{ name: `input`, slots: input },
		{ name: `error`, slots: { ...input, 'error and border': `error_ink` } },
		{ name: `select`, slots: input },
		{ name: `textarea`, slots: input },
		{ name: `checkbox`, slots: { checked: `primary`, text: `text_primary`, help: `text_secondary` } },
	],
	'file-field': [{ name: `file`, slots: input }],
	'hover-card': [{ name: `hover card`, slots: { background: `surface_bg`, border: `border`, text: `text_primary`, link: `link` } }],
	'link-card': [
		{ name: `link card`, slots: { link: `link`, border: `border` } },
		{ name: `current`, slots: { link: `link`, border: `primary_ink` } },
	],
	'menu': [{ name: `menu`, slots: { 'button text': `primary_ink`, 'background': `surface_bg`, 'border': `border`, 'text': `text_primary` } }],
	'modal': [{ name: `dialog`, slots: { background: `surface_bg`, border: `border`, heading: `heading`, text: `text_primary` } }],
	'notice': [notice(`info`), notice(`success`), notice(`warning`), notice(`error`)],
	'page-title': [{ name: `page title`, slots: { heading: `heading` } }],
	'pagination': [{ name: `pages`, slots: { 'current background': `primary`, 'current text': `primary_text`, 'other text': `primary_ink`, 'other border': `primary` } }],
	'picture': [{ name: `picture`, slots: {} }],
	'pill': [pill(`primary`), { name: `outline`, slots: { border: `primary`, text: `text_primary` } }, pill(`green`), pill(`navy`), pill(`orange`)],
	'pin-field': [{ name: `PIN`, slots: input }],
	'progress': [
		{ name: `bar`, slots: { bar: `primary`, text: `text_primary` } },
		{ name: `circle`, slots: { ring: `primary_ink`, track: `border`, middle: `surface_bg`, text: `text_primary` } },
	],
	'radio-group': [{ name: `radios`, slots: { chosen: `primary`, text: `text_primary`, help: `text_secondary` } }],
	'search-field': [
		{ name: `search`, slots: input },
		{ name: `results`, slots: { ...input, 'result': `link`, 'detail and count': `text_secondary` } },
	],
	'segmented': [{ name: `option`, slots: { 'background': `surface_bg`, 'text': `primary_ink`, 'chosen background': `primary`, 'chosen text': `primary_text` } }],
	'site-footer': [{ name: `footer`, slots: { background: `raised_bg`, border: `border`, link: `link`, text: `text_primary` } }],
	'site-header': [{ name: `header`, slots: { 'background': `surface_bg`, 'border': `border`, 'name': `heading`, 'link': `text_primary`, 'current link': `primary_ink`, 'hover': `raised_bg` } }],
	'skeleton': [{ name: `rows`, slots: { bar: `border`, shimmer: `raised_bg` } }],
	'skip-link': [{ name: `skip link`, slots: { background: `primary`, text: `primary_text` } }],
	'slider': [{ name: `slider`, slots: { ...input, slider: `primary` } }],
	'spinner': [
		{ name: `spinner`, slots: { ring: `text_primary` } },
		{ name: `busy button`, slots: { background: `primary`, text: `primary_text` } },
	],
	'status-message': [status(`info`), status(`success`), status(`warning`), status(`error`), { ...status(`info`), name: `toast` }],
	'steps': [{ name: `steps`, slots: { 'current background': `primary`, 'current text': `primary_text`, 'done and to do': `text_secondary`, 'border': `input_border` } }],
	'switch': [{ name: `switch`, slots: { 'on': `primary_ink`, 'off': `input_border`, 'background and on knob': `surface_bg`, 'text': `text_primary` } }],
	'table': [{ name: `rows`, slots: table }],
	'tabs': [{ name: `tab`, slots: { 'text': `text_secondary`, 'chosen text': `primary_ink`, 'line': `border` } }],
	'theme-switcher': [{ name: `theme`, slots: { 'background': `surface_bg`, 'text': `primary_ink`, 'chosen background': `primary`, 'chosen text': `primary_text` } }],
	'tooltip': [{ name: `tooltip`, slots: { background: `text_primary`, text: `page_bg` } }],
	'tree': [{ name: `tree`, slots: { link: `link`, line: `border`, text: `text_primary` } }],
};
