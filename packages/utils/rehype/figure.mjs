/**
 * Rehype plugin: turns an image with a title into a <figure> with that title as its caption.
 * The alt text stays, as it does a different job from a caption. An image alone in a paragraph
 * replaces it, since a <figure> can't go inside a <p>.
 */
export default function rehypeFigure() {
	const isImage = (node) => node.type === `element` && node.tagName === `img`;

	const figure = (image) => {
		const { title, ...properties } = image.properties;
		return {
			type: `element`,
			tagName: `figure`,
			properties: {},
			children: [
				{ ...image, properties: { loading: `lazy`, ...properties } },
				{ type: `element`, tagName: `figcaption`, properties: {}, children: [{ type: `text`, value: String(title) }] },
			],
		};
	};

	const walk = (parent) => {
		parent.children = parent.children.map((node) => {
			if (!node.children) return node;
			const content = node.children.filter((child) => child.type !== `text` || child.value.trim());
			if (node.tagName === `p` && content.length === 1 && isImage(content[0]) && content[0].properties?.title) return figure(content[0]);
			walk(node);
			return node;
		});
	};

	return (tree) => walk(tree);
}
