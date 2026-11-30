export const element = (tagName, properties, ...children) => ({ type: `element`, tagName, properties, children });
export const text = (value) => ({ type: `text`, value });

/** Children without the line breaks between them */
export const content = (node) => node.children.filter((child) => child.type !== `text` || child.value.trim());

/** The only thing in a paragraph, ignoring spaces around it */
export const onlyChild = (paragraph) => {
	const children = content(paragraph);
	return children.length === 1 ? children[0] : null;
};
