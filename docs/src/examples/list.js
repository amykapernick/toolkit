/** Every example: a folder for each component, with a file for each way it's used */
export const examples = Object.entries(import.meta.glob(`./*/*.astro`)).map(([file, load]) => {
	const [, component, name] = /^\.\/(.+)\/(.+)\.astro$/.exec(file);
	return { component, name, id: `${component}-${name}`.toLowerCase().replaceAll(` `, `-`), load };
});
