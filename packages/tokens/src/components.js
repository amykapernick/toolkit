// Which tokens each component uses, for the flavour editor. Slot names say what the colour is for
const button = (name, colour, text, ink) => ({
	name,
	slots: { 'background': colour, 'text': text, 'border': colour, 'hover background': `surface_bg`, 'hover text': ink },
});
const notice = (name) => ({ name, slots: { background: `${name}_bg`, border: `${name}_ink`, text: `text_primary`, strong: `${name}_ink` } });

export const components = {
	page: [{ name: `text`, slots: { 'background': `page_bg`, 'text': `text_primary`, 'quieter text': `text_secondary`, 'heading': `heading`, 'subheading': `subheading`, 'link': `link`, 'focus ring': `focus` } }],
	button: [
		button(`primary`, `primary`, `primary_text`, `primary_ink`),
		{ name: `secondary`, slots: { 'text': `primary_ink`, 'border': `primary`, 'hover background': `primary`, 'hover text': `primary_text` } },
		button(`success`, `success`, `success_text`, `success_ink`),
		button(`warning`, `warning`, `warning_text`, `warning_ink`),
		button(`danger`, `error`, `error_text`, `error_ink`),
	],
	card: [
		{ name: `raised`, slots: { top: `surface_bg`, bottom: `raised_bg`, border: `border`, text: `text_primary` } },
		{ name: `primary`, slots: { background: `primary`, text: `primary_text` } },
	],
	field: [{ name: `input`, slots: { background: `input_bg`, border: `input_border`, text: `text_primary`, help: `text_secondary`, error: `error_ink` } }],
	modal: [{ name: `dialog`, slots: { background: `surface_bg`, border: `border`, text: `text_primary` } }],
	notice: [notice(`info`), notice(`success`), notice(`warning`), notice(`error`)],
	pill: [{ name: `primary`, slots: { border: `primary`, text: `text_primary` } }],
	tabs: [{ name: `tab`, slots: { 'text': `text_secondary`, 'chosen text': `primary_ink`, 'line': `border` } }],
	segmented: [{ name: `option`, slots: { 'background': `surface_bg`, 'text': `primary_ink`, 'chosen background': `primary`, 'chosen text': `primary_text` } }],
	table: [{ name: `rows`, slots: { 'heading background': `navy`, 'heading text': `navy_text`, 'stripe': `raised_bg`, 'border': `border` } }],
};
