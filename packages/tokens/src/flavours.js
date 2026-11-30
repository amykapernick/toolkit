// A flavour is one look: its fonts, shape and which palette colours do which job. Each flavour has
// a light and a dark theme. Flavours extend another one (`kapers` unless they say otherwise), so
// list only what's different.
//
// palette: overrides for hues in palette.js (or extra hues), merged per colour
// roles:   which hue does which job, plus surface colours per theme
// fonts:   font stacks. Projects load the font files themselves
// shape:   radii, borders, shadows and heading/button treatment

const sans = `system-ui, sans-serif`;

export const flavours = {
	kapers: {
		label: `Amy Kapers`,
		source: `amys_kapers`,
		extends: null,
		palette: {},
		roles: {
			primary: `purple_bright`,
			accent: `yellow`,
			heading: `purple_bright`,
			subheading: `navy`,
			link: `purple_bright`,
			success: `green`,
			warning: `orange`,
			error: `red`,
			info: `navy`,
			light: { page: `#f7f0eb`, surface: `#ffffff`, text: `#0d0d0d`, muted: `#606060`, border: `#c9bfb7` },
			dark: { page: `#14171d`, surface: `#26292e`, text: `#f0ece8`, muted: `#bfbfbf`, border: `#4a4d52` },
		},
		fonts: {
			main: `Montserrat, ${sans}`,
			heading: `Montserrat, ${sans}`,
			code: `'Source Code Pro', ui-monospace, monospace`,
		},
		shape: {
			radius: `0.5em`,
			button_radius: `0`,
			border_width: `2px`,
			shadow: `none`,
			shadow_popover: `0 8px 20px rgb(0 0 0 / 20%)`,
			heading_transform: `uppercase`,
			heading_weight: `700`,
			button_transform: `uppercase`,
			button_fill: `flat`,
		},
	},

	blog: {
		label: `Blog`,
		source: `blog`,
		fonts: {
			main: `Rajdhani, ${sans}`,
			heading: `'DM Serif Display', Georgia, serif`,
			display: `Caveat, cursive`,
		},
		shape: {
			radius: `0`,
			border_width: `1px`,
			// The blog's offset multiply block behind cards
			shadow: `10px 10px 0 color-mix(in srgb, var(--accent_fill) 70%, transparent)`,
			heading_transform: `none`,
			heading_weight: `400`,
			button_transform: `none`,
		},
		roles: { accent: `blue` },
	},

	talks: {
		label: `Talks`,
		source: `talks`,
		palette: { navy: { light: `#1b2751` } },
		fonts: { heading: `'DM Serif Display', Georgia, serif` },
		shape: { heading_transform: `none`, heading_weight: `400` },
	},

	house: {
		label: `House`,
		source: `house`,
		palette: { green: { light: `#275942` } },
		roles: { heading: `navy`, accent: `navy` },
		fonts: { heading: `Rajdhani, ${sans}` },
		shape: {
			button_radius: `0.7em`,
			border_width: `1px`,
			shadow: `rgb(13 13 13 / 4%) 0 1px 2px, rgb(95 65 50 / 7%) 0 3px 10px`,
			shadow_popover: `rgb(13 13 13 / 4%) 0 1px 2px, rgb(95 65 50 / 9%) 0 8px 20px`,
			heading_transform: `none`,
			button_transform: `none`,
			button_fill: `gradient`,
		},
	},

	wishlist: {
		label: `Family wishlist`,
		source: `family-wishlist`,
		extends: `house`,
		// Targets WCAG AAA
		contrast: 7,
	},

	printing: {
		label: `3D printing`,
		source: `3d-printing`,
		extends: `house`,
		roles: { primary: `orange`, accent: `orange`, heading: `orange`, link: `orange` },
		shape: { button_radius: `0.5rem`, button_fill: `flat` },
	},

	wedding: {
		label: `Wedding`,
		source: `wedding-template`,
		palette: { theme: { base: `#275942`, light: `#275942`, dark: `#8fc3a6` } },
		roles: {
			primary: `theme`,
			accent: `theme`,
			heading: `theme`,
			subheading: `theme`,
			link: `theme`,
			light: { page: `#ecf4ed` },
			dark: { page: `#121a16`, surface: `#1d2822`, border: `#42524a` },
		},
		fonts: {
			heading: `Baskervville, Georgia, serif`,
			display: `'Ms Madi', cursive`,
		},
		shape: { radius: `0`, heading_weight: `400` },
	},

	scavenger_hunt: {
		label: `Scavenger hunt`,
		source: `scavenger-hunt`,
		palette: { hunt_green: { base: `#275942`, light: `#275942`, dark: `#8fc3a6` } },
		roles: {
			primary: `hunt_green`,
			accent: `yellow`,
			heading: `hunt_green`,
			subheading: `hunt_green`,
			link: `hunt_green`,
			light: { page: `#f6f3e9`, text: `#17201b`, muted: `#55605a`, border: `#17201b` },
			dark: { page: `#17201b`, surface: `#222e27`, border: `#8a978f` },
		},
		fonts: {
			main: `'Bricolage Grotesque Variable', ${sans}`,
			heading: `'Bricolage Grotesque Variable', ${sans}`,
		},
		shape: {
			radius: `18px`,
			button_radius: `12px`,
			shadow: `4px 4px 0 var(--border)`,
			heading_transform: `none`,
			heading_weight: `800`,
			button_transform: `none`,
		},
	},
};
