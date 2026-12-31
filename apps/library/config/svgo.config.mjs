// How every icon is cleaned when it's imported, and by `npm run library -- clean` for icons already in the
// library. The app adds two things per icon: `prefixIds` (so two icons on one page never share an id), and
// for icons with one colour, `convertColors` to currentColor (so they take the colour of the text around them)

export default {
	// Runs the plugins again until nothing changes
	multipass: true,
	// Decimal places kept in numbers. 3 is invisible at icon sizes; 2 is smaller but can shift detailed icons
	floatPrecision: 3,
	plugins: [
		{
			name: `preset-default`,
			params: {
				overrides: {
					// Moves every <style> rule onto the elements it matches, even ones used more than once, so
					// colours are attributes the app can change and `class` can go
					inlineStyles: { onlyMatchedOnce: false },
				},
			},
		},
		// width and height go, viewBox stays: icons scale with whatever they're in
		`removeDimensions`,
		// Icons never need scripts or event handlers
		`removeScripts`,
		// style="fill: red" becomes fill="red", for the same reason as inlineStyles
		`convertStyleToAttrs`,
		// Leftovers from the apps that made them. `class` is safe to remove after inlineStyles. `#` separates an
		// element from its attribute (svg#style), since the usual `:` would split xml:space
		{
			name: `removeAttrs`,
			params: { elemSeparator: `#`, attrs: [`class`, `data-.*`, `xml:space`, `svg#style`] },
		},
		// Titles are often empty or the file name. Where an icon is used, the page labels it
		`removeTitle`,
		// xlink:href becomes href (SVG 2)
		`removeXlink`,
		// The same attribute order in every file, so changes are easy to compare
		`sortAttrs`,
	],
};
