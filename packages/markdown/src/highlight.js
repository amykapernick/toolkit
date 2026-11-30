import Prism from 'prismjs';
import loadLanguages from 'prismjs/components/index.js';

loadLanguages([`bash`, `scss`, `json`, `jsx`, `tsx`, `typescript`, `yaml`]);

/** Names for the same language. The name used here is the class, which code.css shows as a label */
const aliases = { js: `javascript`, ts: `typescript`, sh: `bash`, shell: `bash`, zsh: `bash`, yml: `yaml`, markup: `html`, xml: `html`, svg: `html` };
const grammars = { html: `markup` };

/** Highlights code blocks with Prism. Astro does this itself, with syntaxHighlight: 'prism' */
export const highlight = {
	name: `highlight`,
	element: {
		filter: [`pre`],
		visit(node, ctx) {
			const code = node.children.find((child) => child.tagName === `code`);
			const name = [code?.properties?.className ?? []].flat().find((item) => item.startsWith(`language-`))?.slice(9).toLowerCase();
			if (!name) return;
			const language = aliases[name] ?? name;
			const grammar = Prism.languages[grammars[language] ?? language];
			if (!grammar) return;
			const html = Prism.highlight(ctx.textContent(code).replace(/\n$/, ``), grammar, language);
			ctx.replaceNode(node, { type: `raw`, value: `<pre class="language-${language}" data-language="${language}" tabindex="0"><code>${html}</code></pre>` });
		},
	},
};
