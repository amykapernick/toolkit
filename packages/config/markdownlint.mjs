// For markdownlint-cli2. Most of it fixes itself with --fix
export default {
	'default': true,
	// Long lines, tabs in code and HTML are fine
	'line-length': false,
	'no-hard-tabs': false,
	'no-inline-html': false,
	// Frontmatter often has the title
	'first-line-heading': false,
	'no-duplicate-heading': { siblings_only: true },
	'ul-style': { style: `dash` },
	'emphasis-style': { style: `underscore` },
	'strong-style': { style: `asterisk` },
	'code-block-style': { style: `fenced` },
	// Accessibility: images have alt text, and links say where they go
	'no-alt-text': true,
	'descriptive-link-text': true,
};
