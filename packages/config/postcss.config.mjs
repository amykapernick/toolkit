// The PostCSS setup every site uses: Sass-like variables and mixins, and nesting.
// For a see-through colour use rgb(from $colour r g b / 50%), which browsers do themselves.
// Write CSS Modules next to components, and shared mixins in src/styles/mixins.
import advancedVariables from 'postcss-advanced-variables';
import nesting from 'postcss-nesting';

/**
 * Fills in `@name` values with the variable they point at, however many steps away.
 * The same job as the formatVariables copies, without changing the object it's given.
 */
export const formatVariables = (variables) => {
	const resolve = (value, seen) => {
		if (typeof value !== `string` || !value.startsWith(`@`)) return value;
		const name = value.slice(1);
		if (!Object.hasOwn(variables, name)) throw new Error(`"${value}" points at a variable that doesn't exist`);
		if (seen.includes(name)) throw new Error(`Variables point at each other in a loop: ${[...seen, name].join(` → `)}`);
		return resolve(variables[name], [...seen, name]);
	};
	return Object.fromEntries(Object.entries(variables).map(([name, value]) => [name, resolve(value, [name])]));
};

/**
 * @param {{ variables?: Record<string, string> }} [options] variables become `$name` in CSS
 */
export default ({ variables = {} } = {}) => ({
	plugins: [
		// Vite inlines @import before this runs, so aliases and packages work in imports
		advancedVariables({ disable: `@import`, variables: formatVariables(variables) }),
		nesting({ noIsPseudoSelector: true }),
	],
});
